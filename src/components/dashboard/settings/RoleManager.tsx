'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
    ShieldCheck, Plus, Trash2, Save, 
    Eye, PlusCircle, Pencil, Trash, Settings,
    ShoppingBag, Users, Truck, BarChart3, Tag, MessageCircle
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
    const [roles, setRoles] = useState<any[]>([]);
    const [permissions, setPermissions] = useState<any[]>([]);
    const [selectedRole, setSelectedRole] = useState<string | null>(null);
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
            
            if (rolesError || permsError) {
                console.error('Erro nas tabelas:', rolesError || permsError);
                setError('Tabelas de permissões não encontradas. Certifique-se de rodar a migração SQL no seu painel do Supabase.');
                return;
            }

            setRoles(rolesData || []);
            setPermissions(permsData || []);
            
            if (rolesData && rolesData.length > 0 && !selectedRole) {
                setSelectedRole(rolesData[0].id);
            }
        } catch (err: any) {
            console.error('Erro ao carregar dados:', err);
            setError('Erro inesperado ao carregar permissões.');
        } finally {
            setLoading(false);
        }
    }

    const handleTogglePermission = (moduleId: string, actionId: string) => {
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

    const handleSavePermissions = async () => {
        if (!selectedRole) return;
        setSaving(true);
        try {
            const rolePerms = permissions.filter(p => p.role_id === selectedRole);
            
            // Upsert permissions for this role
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
            alert('Permissões do cargo atualizadas!');
        } catch (error: any) {
            alert('Erro ao salvar: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-12 text-center animate-pulse text-neutral-400">Carregando permissões...</div>;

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

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="flex flex-wrap gap-2">
                    {roles.map(role => (
                        <button
                            key={role.id}
                            onClick={() => setSelectedRole(role.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                                selectedRole === role.id 
                                ? 'bg-neutral-900 text-white shadow-lg' 
                                : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                            }`}
                        >
                            {role.name}
                        </button>
                    ))}
                    {isEditing && (
                        <button className="p-2 text-neutral-400 hover:text-neutral-900 transition-colors">
                            <Plus size={20} />
                        </button>
                    )}
                </div>

                {isEditing && (
                    <button 
                        onClick={handleSavePermissions}
                        disabled={saving}
                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 font-bold transition-all disabled:opacity-50"
                    >
                        <Save size={18} />
                        {saving ? 'Salvando...' : 'Salvar Cargo'}
                    </button>
                )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto border border-neutral-100 rounded-2xl shadow-sm">
                <table className="min-w-full divide-y divide-neutral-100">
                    <thead className="bg-neutral-50">
                        <tr>
                            <th className="px-6 py-4 text-left text-[10px] font-black text-neutral-400 uppercase tracking-widest">Módulo</th>
                            {ACTIONS.map(action => (
                                <th key={action.id} className="px-4 py-4 text-center">
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="p-1.5 bg-white rounded-lg text-neutral-400 shadow-sm">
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
                                            <div className="p-2 bg-neutral-100 rounded-lg text-neutral-500">
                                                {module.icon}
                                            </div>
                                            <span className="text-sm font-bold text-neutral-900">{module.name}</span>
                                        </div>
                                    </td>
                                    {ACTIONS.map(action => (
                                        <td key={action.id} className="px-4 py-4 text-center">
                                            <button
                                                disabled={!isEditing || selectedRole === 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'}
                                                onClick={() => handleTogglePermission(module.id, action.id)}
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto transition-all ${
                                                    perm?.[action.id] 
                                                    ? 'bg-blue-50 text-blue-600 border-2 border-blue-100' 
                                                    : 'bg-neutral-50 text-neutral-200 border-2 border-transparent'
                                                } ${isEditing ? 'hover:scale-110 active:scale-95' : 'cursor-default'}`}
                                            >
                                                <div className={`w-3 h-3 rounded-full ${perm?.[action.id] ? 'bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.4)]' : 'bg-neutral-200'}`} />
                                            </button>
                                        </td>
                                    ))}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
                {MODULES.map(module => {
                    const perm = permissions.find(p => p.role_id === selectedRole && p.module_name === module.id);
                    const isAdmin = selectedRole === 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11';

                    return (
                        <div key={module.id} className="bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm">
                            <div className="p-4 bg-neutral-50 border-b border-neutral-100 flex items-center gap-3">
                                <div className="p-2 bg-white rounded-lg text-neutral-500 shadow-sm">
                                    {module.icon}
                                </div>
                                <span className="font-bold text-neutral-900">{module.name}</span>
                            </div>
                            <div className="p-2 grid grid-cols-2 gap-2">
                                {ACTIONS.map(action => (
                                    <button
                                        key={action.id}
                                        disabled={!isEditing || isAdmin}
                                        onClick={() => handleTogglePermission(module.id, action.id)}
                                        className={`flex items-center justify-between p-3 rounded-xl border-2 transition-all ${
                                            perm?.[action.id]
                                            ? 'bg-blue-50 border-blue-100 text-blue-700'
                                            : 'bg-white border-transparent text-neutral-400'
                                        } ${(!isEditing || isAdmin) ? 'opacity-50' : 'active:scale-95'}`}
                                    >
                                        <div className="flex items-center gap-2">
                                            {action.icon}
                                            <span className="text-[10px] font-black uppercase tracking-tighter">{action.name}</span>
                                        </div>
                                        <div className={`w-2 h-2 rounded-full ${perm?.[action.id] ? 'bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]' : 'bg-neutral-200'}`} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {selectedRole === 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' && (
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
