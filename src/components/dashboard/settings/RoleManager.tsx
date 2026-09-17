'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    ShieldCheck, Plus, Trash2, Save, 
    Eye, PlusCircle, Pencil, Trash, Settings,
    ShoppingBag, Users, Truck, BarChart3, Tag, MessageCircle,
    UserCheck, User, Check, Shield, Search, Lock,
    Store, Briefcase, Megaphone, FileBarChart, Contact2, DollarSign
} from 'lucide-react';

import { useFeedback } from '@/components/ui/FeedbackModal';

const MODULES = [
    { id: 'products', name: 'Produtos & Estoque', icon: <Tag size={16} /> },
    { id: 'catalogs', name: 'Catálogos Digitais', icon: <Store size={16} /> },
    { id: 'sales', name: 'Vendas & PDV', icon: <DollarSign size={16} /> },
    { id: 'delivery', name: 'Delivery', icon: <Truck size={16} /> },
    { id: 'malinha', name: 'Campanhas (Eventos & Orçamentos)', icon: <Briefcase size={16} /> },
    { id: 'customers', name: 'Clientes', icon: <Contact2 size={16} /> },
    { id: 'broadcasts', name: 'Transmissões WhatsApp', icon: <Megaphone size={16} /> },
    { id: 'chat', name: 'WhatsApp Chat ao Vivo', icon: <MessageCircle size={16} /> },
    { id: 'suppliers', name: 'Fornecedores', icon: <Truck size={16} /> },
    { id: 'finance', name: 'Financeiro', icon: <BarChart3 size={16} /> },
    { id: 'reports', name: 'Relatórios & DRE', icon: <FileBarChart size={16} /> },
    { id: 'users', name: 'Usuários / Equipe', icon: <Users size={16} /> },
    { id: 'settings', name: 'Configurações do Sistema', icon: <Settings size={16} /> }
];

const ACTIONS = [
    { id: 'can_view', name: 'Ver', icon: <Eye size={14} /> },
    { id: 'can_create', name: 'Criar', icon: <PlusCircle size={14} /> },
    { id: 'can_edit', name: 'Editar', icon: <Pencil size={14} /> },
    { id: 'can_delete', name: 'Excluir', icon: <Trash size={14} /> },
    { id: 'can_manage', name: 'Gerenciar', icon: <Settings size={14} /> }
];

export default function RoleManager({ isEditing }: { isEditing: boolean }) {
    const { showSuccess, showError, showWarning } = useFeedback();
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

    // Check if role action is granted
    const isRoleActionChecked = (roleId: string | null, moduleId: string, actionId: string): boolean => {
        if (!roleId) return false;
        const roleObj = roles.find(r => r.id === roleId);
        const perm = permissions.find(p => p.role_id === roleId && p.module_name === moduleId);

        if (perm && typeof perm[actionId] === 'boolean') {
            return perm[actionId];
        }

        // Se for cargo de Administrador, novos módulos vêm 100% selecionados por padrão
        const isAdmin = roleObj?.name?.toLowerCase().includes('admin') || roleId === 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';
        if (isAdmin) {
            return true;
        }

        return false;
    };

    // Check if user action is granted (custom or inherited from role)
    const isUserActionChecked = (userId: string, moduleId: string, actionId: string): boolean => {
        const userObj = usersList.find(u => u.id === userId);
        const userCustomMap = userPermissionsMap[userId];

        if (userCustomMap && userCustomMap[moduleId] && typeof userCustomMap[moduleId][actionId] === 'boolean') {
            return userCustomMap[moduleId][actionId];
        }

        return isRoleActionChecked(userObj?.role_id, moduleId, actionId);
    };

    // Role Permission Toggle
    const handleToggleRolePermission = (moduleId: string, actionId: string) => {
        if (!isEditing || !selectedRole) return;

        setPermissions(prev => {
            const existing = prev.find(p => p.role_id === selectedRole && p.module_name === moduleId);
            const currentChecked = isRoleActionChecked(selectedRole, moduleId, actionId);
            const newChecked = !currentChecked;

            if (existing) {
                return prev.map(p => 
                    (p.role_id === selectedRole && p.module_name === moduleId)
                        ? { ...p, [actionId]: newChecked }
                        : p
                );
            } else {
                const baseView = isRoleActionChecked(selectedRole, moduleId, 'can_view');
                const baseCreate = isRoleActionChecked(selectedRole, moduleId, 'can_create');
                const baseEdit = isRoleActionChecked(selectedRole, moduleId, 'can_edit');
                const baseDelete = isRoleActionChecked(selectedRole, moduleId, 'can_delete');
                const baseManage = isRoleActionChecked(selectedRole, moduleId, 'can_manage');

                return [...prev, {
                    role_id: selectedRole,
                    module_name: moduleId,
                    can_view: actionId === 'can_view' ? newChecked : baseView,
                    can_create: actionId === 'can_create' ? newChecked : baseCreate,
                    can_edit: actionId === 'can_edit' ? newChecked : baseEdit,
                    can_delete: actionId === 'can_delete' ? newChecked : baseDelete,
                    can_manage: actionId === 'can_manage' ? newChecked : baseManage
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
            const currentVal = isUserActionChecked(selectedUserId, moduleId, actionId);

            return {
                ...prev,
                [selectedUserId]: {
                    ...currentUserMap,
                    [moduleId]: {
                        ...currentModuleMap,
                        [actionId]: !currentVal
                    }
                }
            };
        });
    };

    const handleSaveRolePermissions = async () => {
        if (!selectedRole) return;
        setSaving(true);
        try {
            const recordsToSave = MODULES.map(mod => ({
                role_id: selectedRole,
                module_name: mod.id,
                can_view: isRoleActionChecked(selectedRole, mod.id, 'can_view'),
                can_create: isRoleActionChecked(selectedRole, mod.id, 'can_create'),
                can_edit: isRoleActionChecked(selectedRole, mod.id, 'can_edit'),
                can_delete: isRoleActionChecked(selectedRole, mod.id, 'can_delete'),
                can_manage: isRoleActionChecked(selectedRole, mod.id, 'can_manage'),
            }));

            const { error } = await supabase.from('permissions').upsert(
                recordsToSave,
                { onConflict: 'role_id,module_name' }
            );

            if (error) throw error;

            const { data: permsData } = await supabase.from('permissions').select('*');
            if (permsData) setPermissions(permsData);

            showSuccess('Permissões do cargo atualizadas com sucesso!', 'Cargo Atualizado');
        } catch (error: any) {
            console.error('Erro ao salvar permissões:', error);
            if (error.code === '42501' || error.message?.includes('Forbidden') || error.status === 403) {
                showError('Erro de permissão (403 Forbidden) no Supabase. Por favor, execute o script SQL da migration 0009_permissions_rls_fix.sql no SQL Editor do seu Supabase para liberar o RLS da tabela permissions.', 'Erro de Permissão (403)');
            } else {
                showError('Erro ao salvar permissões do cargo: ' + (error.message || 'Erro desconhecido.'), 'Erro ao Salvar');
            }
        } finally {
            setSaving(false);
        }
    };

    const handleSaveUserPermissions = async () => {
        if (!selectedUserId) return;
        setSaving(true);
        try {
            const userCustomPerms = userPermissionsMap[selectedUserId] || {};

            const { error } = await supabase
                .from('profiles')
                .update({ custom_permissions: userCustomPerms })
                .eq('id', selectedUserId);

            if (error) throw error;
            showSuccess('Permissões específicas do usuário salvas com sucesso!', 'Usuário Atualizado');
        } catch (error: any) {
            showError('Erro ao salvar permissões do usuário: ' + error.message, 'Erro ao Salvar');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-8 text-center text-neutral-400 text-xs flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-neutral-400 border-t-transparent rounded-full animate-spin" />
                Carregando gerenciador de acessos...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 bg-red-50 text-red-700 rounded-2xl border border-red-200 text-xs space-y-2">
                <p className="font-bold">{error}</p>
            </div>
        );
    }

    const selectedRoleObj = roles.find(r => r.id === selectedRole);
    const selectedUserObj = usersList.find(u => u.id === selectedUserId);
    const selectedUserRoleName = roles.find(r => r.id === selectedUserObj?.role_id)?.name || selectedUserObj?.role || 'Funcionário';

    return (
        <div className="space-y-6">
            {/* Header Switcher & Save Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
                <div className="flex items-center gap-2 p-1 bg-neutral-100 rounded-xl w-fit">
                    <button
                        onClick={() => setManagerMode('roles')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                            managerMode === 'roles'
                            ? 'bg-white text-neutral-900 shadow-xs'
                            : 'text-neutral-500 hover:text-neutral-900'
                        }`}
                    >
                        <Shield size={15} /> Permissões por Cargo
                    </button>
                    <button
                        onClick={() => setManagerMode('users')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                            managerMode === 'users'
                            ? 'bg-white text-neutral-900 shadow-xs'
                            : 'text-neutral-500 hover:text-neutral-900'
                        }`}
                    >
                        <UserCheck size={15} /> Permissões por Usuário
                    </button>
                </div>

                {isEditing && (
                    <button
                        onClick={managerMode === 'roles' ? handleSaveRolePermissions : handleSaveUserPermissions}
                        disabled={saving}
                        className="px-5 py-2.5 bg-[#25D366] text-white font-bold text-xs rounded-xl hover:bg-[#1ebd5b] transition-all flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
                    >
                        {saving ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <Save size={16} />
                        )}
                        <span>{managerMode === 'roles' ? 'Salvar Alterações do Cargo' : 'Salvar Regras do Usuário'}</span>
                    </button>
                )}
            </div>

            {/* MODO 1: PERMISSÕES POR CARGO */}
            {managerMode === 'roles' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                    {/* Role Selector Pills */}
                    <div className="flex flex-wrap gap-2">
                        {roles.map(role => (
                            <button
                                key={role.id}
                                onClick={() => setSelectedRole(role.id)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                    selectedRole === role.id 
                                    ? 'bg-neutral-900 text-white shadow-xs' 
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
                                                const isChecked = isRoleActionChecked(selectedRole, module.id, action.id);

                                                return (
                                                    <td key={action.id} className="px-4 py-4 text-center">
                                                        <button
                                                            disabled={!isEditing}
                                                            onClick={() => handleToggleRolePermission(module.id, action.id)}
                                                            className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto transition-all ${
                                                                isChecked 
                                                                ? 'bg-[#25D366]/15 text-[#25D366] border-2 border-[#25D366]/30' 
                                                                : 'bg-neutral-50 text-neutral-300 border-2 border-transparent'
                                                            } ${isEditing ? 'hover:scale-110 active:scale-95' : 'cursor-default'}`}
                                                        >
                                                            <div className={`w-3 h-3 rounded-full ${isChecked ? 'bg-[#25D366] shadow-[0_0_8px_rgba(37,211,102,0.4)]' : 'bg-neutral-200'}`} />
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
                                                        const isAllowed = isUserActionChecked(selectedUserObj.id, module.id, action.id);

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
        </div>
    );
}
