'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    ShieldCheck, Plus, Trash2, Save, 
    Eye, PlusCircle, Pencil, Trash, Settings,
    ShoppingBag, Users, Truck, BarChart3, Tag, MessageCircle,
    UserCheck, User, Check, Shield, Search, Lock
} from 'lucide-react';

const MODULES = [
    { id: 'products', name: 'Produtos', icon: <Tag size={16} /> },
    { id: 'sales', name: 'Vendas / PDV', icon: <ShoppingBag size={16} /> },
    { id: 'customers', name: 'Clientes', icon: <Users size={16} /> },
    { id: 'suppliers', name: 'Fornecedores', icon: <Truck size={16} /> },
    { id: 'finance', name: 'Financeiro', icon: <BarChart3 size={16} /> },
    { id: 'users', name: 'Usuários/Equipe', icon: <Users size={16} /> },
    { id: 'settings', name: 'Configurações', icon: <Settings size={16} /> }
];

const ACTIONS = [
    { id: 'can_view', name: 'Ver', icon: <Eye size={14} /> },
    { id: 'can_create', name: 'Criar', icon: <PlusCircle size={14} /> },
    { id: 'can_edit', name: 'Editar', icon: <Pencil size={14} /> },
    { id: 'can_delete', name: 'Excluir', icon: <Trash size={14} /> },
    { id: 'can_manage', name: 'Gerenciar', icon: <Settings size={14} /> }
];

export default function RoleManager({ isEditing }: { isEditing: boolean }) {
    const [managerMode, setManagerMode] = useState<'roles' | 'users'>('roles');
    
    // Roles mode state
    const [roles, setRoles] = useState<any[]>([]);
    const [permissions, setPermissions] = useState<any[]>([]);
    const [selectedRole, setSelectedRole] = useState<string | null>(null);
    
    // Users mode state
    const [usersList, setUsersList] = useState<any[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [userPermissionsMap, setUserPermissionsMap] = useState<Record<string, Record<string, Record<string, boolean>>>>({});
    const [userSearchTerm, setUserSearchTerm] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {
        setLoading(true);
        setError(null);
        try {
            const { data: rolesData, error: rolesError } = await supabase.from('roles').select('*').order('name');
            const { data: permsData, error: permsError } = await supabase.from('permissions').select('*');
            const { data: usersData, error: usersError } = await supabase.from('profiles').select('*').order('full_name');

            if (rolesError || permsError) {
                console.error('Erro nas tabelas:', rolesError || permsError);
                setError('Tabelas de permissões não encontradas. Certifique-se de rodar a migração SQL no seu painel do Supabase.');
                return;
            }

            setRoles(rolesData || []);
            setPermissions(permsData || []);
            setUsersList(usersData || []);

            // Populate initial custom permissions per user
            const initialUserPerms: Record<string, Record<string, Record<string, boolean>>> = {};
            usersData?.forEach((u: any) => {
                if (u.custom_permissions && typeof u.custom_permissions === 'object') {
                    initialUserPerms[u.id] = u.custom_permissions;
                }
            });
            setUserPermissionsMap(initialUserPerms);

            if (rolesData && rolesData.length > 0 && !selectedRole) {
                setSelectedRole(rolesData[0].id);
            }

            if (usersData && usersData.length > 0 && !selectedUserId) {
                setSelectedUserId(usersData[0].id);
            }
        } catch (err: any) {
            console.error('Erro ao carregar dados:', err);
            setError('Erro inesperado ao carregar permissões.');
        } finally {
            setLoading(false);
        }
    }

    // Role Permission Toggle
    const handleToggleRolePermission = (moduleId: string, actionId: string) => {
        if (!isEditing || !selectedRole) return;

        setPermissions(prev => {
            const existing = prev.find(p => p.role_id === selectedRole && p.module_name === moduleId);
            
            if (existing) {
                return prev.map(p => 
                    (p.role_id === selectedRole && p.module_name === moduleId)
                        ? { ...p, [actionId]: !p[actionId] }
                        : p
                );
            } else {
                return [...prev, {
                    role_id: selectedRole,
                    module_name: moduleId,
                    can_view: actionId === 'can_view',
                    can_create: actionId === 'can_create',
                    can_edit: actionId === 'can_edit',
                    can_delete: actionId === 'can_delete',
                    can_manage: actionId === 'can_manage'
                }];
            }
        });
    };

    // User-Specific Permission Toggle
    const handleToggleUserPermission = (moduleId: string, actionId: string) => {
        if (!isEditing || !selectedUserId) return;

        setUserPermissionsMap(prev => {
            const currentUserMap = prev[selectedUserId] || {};
            const currentModuleMap = currentUserMap[moduleId] || {};
            const currentValue = !!currentModuleMap[actionId];

            return {
                ...prev,
                [selectedUserId]: {
                    ...currentUserMap,
                    [moduleId]: {
                        ...currentModuleMap,
                        [actionId]: !currentValue
                    }
                }
            };
        });
    };

    const handleSaveRolePermissions = async () => {
        if (!selectedRole) return;
        setSaving(true);
        try {
            const rolePerms = permissions.filter(p => p.role_id === selectedRole);
            
            const { error } = await supabase.from('permissions').upsert(
                rolePerms.map(p => ({
                    role_id: p.role_id,
                    module_name: p.module_name,
                    can_view: p.can_view,
                    can_create: p.can_create,
                    can_edit: p.can_edit,
                    can_delete: p.can_delete,
                    can_manage: p.can_manage
                })),
                { onConflict: 'role_id,module_name' }
            );

            if (error) throw error;
            alert('Permissões do cargo atualizadas com sucesso!');
        } catch (error: any) {
            alert('Erro ao salvar permissões do cargo: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleSaveUserPermissions = async () => {
        if (!selectedUserId) return;
        setSaving(true);
        try {
            const userCustomPerms = userPermissionsMap[selectedUserId] || {};

            // Save in profiles table custom_permissions column
            const { error } = await supabase
                .from('profiles')
                .update({ custom_permissions: userCustomPerms })
                .eq('id', selectedUserId);

            if (error) throw error;
            alert('Permissões específicas do usuário salvas com sucesso!');
        } catch (error: any) {
            alert('Erro ao salvar permissões do usuário: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-12 text-center animate-pulse text-neutral-400 font-medium text-sm">Carregando permissões do sistema...</div>;

    if (error) return (
        <div className="p-8 bg-red-50 border border-red-100 rounded-2xl text-center space-y-4">
            <ShieldCheck className="mx-auto text-red-600" size={40} />
            <div>
                <h3 className="font-bold text-red-900">Atenção</h3>
                <p className="text-sm text-red-700">{error}</p>
            </div>
            <button 
                onClick={fetchData}
                className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-bold hover:bg-red-100 transition-all"
            >
                Tentar Novamente
            </button>
        </div>
    );

    const selectedUserObj = usersList.find(u => u.id === selectedUserId);
    const selectedUserRoleName = roles.find(r => r.id === selectedUserObj?.role_id)?.name || selectedUserObj?.role || 'Funcionário';

    return (
        <div className="space-y-6">
            {/* Seletor do Modo de Permissão (Por Cargo vs Por Usuário) */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-neutral-100 p-1.5 rounded-2xl border border-neutral-200">
                <div className="flex gap-1.5 w-full sm:w-auto">
                    <button
                        onClick={() => setManagerMode('roles')}
                        className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                            managerMode === 'roles'
                            ? 'bg-neutral-900 text-white shadow-md'
                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200'
                        }`}
                    >
                        <ShieldCheck size={16} /> Permissões por Cargo (Roles)
                    </button>

                    <button
                        onClick={() => setManagerMode('users')}
                        className={`flex-1 sm:flex-initial px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                            managerMode === 'users'
                            ? 'bg-neutral-900 text-white shadow-md'
                            : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200'
                        }`}
                    >
                        <UserCheck size={16} /> Permissões por Usuário Específico
                    </button>
                </div>

                {isEditing && (
                    <button 
                        onClick={managerMode === 'roles' ? handleSaveRolePermissions : handleSaveUserPermissions}
                        disabled={saving}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#25D366] text-white px-6 py-2.5 rounded-xl hover:bg-[#1ebd5b] font-bold text-xs transition-all shadow-md disabled:opacity-50"
                    >
                        <Save size={16} />
                        {saving ? 'Salvando...' : managerMode === 'roles' ? 'Salvar Permissões do Cargo' : 'Salvar Permissões do Usuário'}
                    </button>
                )}
            </div>

            {/* MODO 1: PERMISSÕES POR CARGO */}
            {managerMode === 'roles' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                    <div className="flex flex-wrap gap-2">
                        {roles.map(role => (
                            <button
                                key={role.id}
                                onClick={() => setSelectedRole(role.id)}
                                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                    selectedRole === role.id 
                                    ? 'bg-neutral-900 text-white shadow-md' 
                                    : 'bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                                }`}
                            >
                                {role.name}
                            </button>
                        ))}
                    </div>

                    {/* Desktop Matrix */}
                    <div className="hidden md:block overflow-x-auto border border-neutral-200 rounded-2xl shadow-xs bg-white">
                        <table className="min-w-full divide-y divide-neutral-100">
                            <thead className="bg-neutral-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[10px] font-black text-neutral-400 uppercase tracking-widest">Módulo</th>
                                    {ACTIONS.map(action => (
                                        <th key={action.id} className="px-4 py-4 text-center">
                                            <div className="flex flex-col items-center gap-1">
                                                <div className="p-1.5 bg-white rounded-lg text-neutral-500 shadow-xs border border-neutral-100">
                                                    {action.icon}
                                                </div>
                                                <span className="text-[10px] font-bold text-neutral-500 uppercase">{action.name}</span>
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-neutral-50">
                                {MODULES.map(module => {
                                    const perm = permissions.find(p => p.role_id === selectedRole && p.module_name === module.id);
                                    
                                    return (
                                        <tr key={module.id} className="hover:bg-neutral-50/50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-neutral-100 rounded-lg text-neutral-600">
                                                        {module.icon}
                                                    </div>
                                                    <span className="text-sm font-bold text-neutral-900">{module.name}</span>
                                                </div>
                                            </td>
                                            {ACTIONS.map(action => (
                                                <td key={action.id} className="px-4 py-4 text-center">
                                                    <button
                                                        disabled={!isEditing || selectedRole === 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'}
                                                        onClick={() => handleToggleRolePermission(module.id, action.id)}
                                                        className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto transition-all ${
                                                            perm?.[action.id] 
                                                            ? 'bg-[#25D366]/15 text-[#25D366] border-2 border-[#25D366]/30' 
                                                            : 'bg-neutral-50 text-neutral-300 border-2 border-transparent'
                                                        } ${isEditing ? 'hover:scale-110 active:scale-95' : 'cursor-default'}`}
                                                    >
                                                        <div className={`w-3 h-3 rounded-full ${perm?.[action.id] ? 'bg-[#25D366] shadow-[0_0_8px_rgba(37,211,102,0.4)]' : 'bg-neutral-200'}`} />
                                                    </button>
                                                </td>
                                            ))}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* MODO 2: PERMISSÕES POR USUÁRIO ESPECÍFICO */}
            {managerMode === 'users' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                    {/* Seletor do Usuário da Equipe */}
                    <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
                                    <UserCheck size={18} className="text-[#25D366]" /> Selecione o Usuário para Ajuste Personalizado
                                </h3>
                                <p className="text-xs text-neutral-500">Defina regras de acesso sob medida que sobrescrevem o cargo padrão do funcionário.</p>
                            </div>

                            {/* Search bar usuários */}
                            <div className="relative w-full sm:w-64">
                                <Search size={14} className="absolute left-3 top-2.5 text-neutral-400" />
                                <input 
                                    type="text" 
                                    placeholder="Buscar usuário..."
                                    value={userSearchTerm}
                                    onChange={(e) => setUserSearchTerm(e.target.value)}
                                    className="w-full pl-8 pr-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#25D366]"
                                />
                            </div>
                        </div>

                        {/* List of Users Pills */}
                        <div className="flex flex-wrap gap-2 pt-2">
                            {usersList
                                .filter(u => (u.full_name || u.email || '').toLowerCase().includes(userSearchTerm.toLowerCase()))
                                .map(user => {
                                    const isSelected = selectedUserId === user.id;
                                    const userRole = roles.find(r => r.id === user.role_id)?.name || user.role || 'Funcionário';

                                    return (
                                        <button
                                            key={user.id}
                                            onClick={() => setSelectedUserId(user.id)}
                                            className={`p-2.5 px-4 rounded-xl text-xs text-left transition-all flex items-center gap-3 border ${
                                                isSelected 
                                                ? 'bg-neutral-900 text-white border-neutral-900 shadow-md' 
                                                : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                                            }`}
                                        >
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
                                                isSelected ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-neutral-600'
                                            }`}>
                                                {user.full_name ? user.full_name[0].toUpperCase() : <User size={16} />}
                                            </div>
                                            <div>
                                                <p className="font-bold text-xs leading-tight">{user.full_name || 'Sem nome'}</p>
                                                <span className={`text-[10px] font-semibold ${isSelected ? 'text-neutral-300' : 'text-neutral-400'}`}>
                                                    Cargo: {userRole}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}
                        </div>
                    </div>

                    {/* Matriz de Permissões Customizadas do Usuário Selecionado */}
                    {selectedUserObj && (
                        <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden space-y-4 p-5">
                            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                                <div>
                                    <h4 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
                                        Permissões Exclusivas: <span className="text-[#25D366]">{selectedUserObj.full_name}</span>
                                    </h4>
                                    <p className="text-xs text-neutral-500">
                                        {selectedUserObj.email} &bull; Cargo Padrão: <strong>{selectedUserRoleName}</strong>
                                    </p>
                                </div>
                            </div>

                            {/* Desktop Table View for User */}
                            <div className="hidden md:block overflow-x-auto border border-neutral-100 rounded-xl">
                                <table className="min-w-full divide-y divide-neutral-100">
                                    <thead className="bg-neutral-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-[10px] font-black text-neutral-400 uppercase tracking-widest">Módulo</th>
                                            {ACTIONS.map(action => (
                                                <th key={action.id} className="px-4 py-4 text-center">
                                                    <div className="flex flex-col items-center gap-1">
                                                        <div className="p-1.5 bg-white rounded-lg text-neutral-500 shadow-xs border border-neutral-100">
                                                            {action.icon}
                                                        </div>
                                                        <span className="text-[10px] font-bold text-neutral-500 uppercase">{action.name}</span>
                                                    </div>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-neutral-50">
                                        {MODULES.map(module => {
                                            const userPerms = userPermissionsMap[selectedUserObj.id]?.[module.id];
                                            
                                            return (
                                                <tr key={module.id} className="hover:bg-neutral-50/50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-neutral-100 rounded-lg text-neutral-600">
                                                                {module.icon}
                                                            </div>
                                                            <span className="text-sm font-bold text-neutral-900">{module.name}</span>
                                                        </div>
                                                    </td>
                                                    {ACTIONS.map(action => {
                                                        const isAllowed = !!userPerms?.[action.id];

                                                        return (
                                                            <td key={action.id} className="px-4 py-4 text-center">
                                                                <button
                                                                    disabled={!isEditing}
                                                                    onClick={() => handleToggleUserPermission(module.id, action.id)}
                                                                    className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto transition-all ${
                                                                        isAllowed 
                                                                        ? 'bg-[#25D366]/15 text-[#25D366] border-2 border-[#25D366]/30' 
                                                                        : 'bg-neutral-50 text-neutral-300 border-2 border-transparent'
                                                                    } ${isEditing ? 'hover:scale-110 active:scale-95' : 'cursor-default'}`}
                                                                >
                                                                    <div className={`w-3 h-3 rounded-full ${isAllowed ? 'bg-[#25D366] shadow-[0_0_8px_rgba(37,211,102,0.4)]' : 'bg-neutral-200'}`} />
                                                                </button>
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {selectedRole === 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' && managerMode === 'roles' && (
                <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center gap-3">
                    <ShieldCheck className="text-amber-600" size={20} />
                    <p className="text-xs text-amber-800 font-medium">
                        O cargo de <strong>Administrador</strong> possui permissões mestras e não pode ser editado.
                    </p>
                </div>
            )}
        </div>
    );
}
