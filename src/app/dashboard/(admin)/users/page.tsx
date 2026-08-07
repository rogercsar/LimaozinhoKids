'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { UserPlus, Trash2, Shield, Edit, ShieldCheck, Settings, MoreVertical } from 'lucide-react';
import { deleteEmployee } from '@/app/actions/users';
import { Pagination } from '@/components/ui/Pagination';
import { useFeedback } from '@/components/ui/FeedbackModal';
import Link from 'next/link';

export default function UsersPage() {
    const { showSuccess, showError, showConfirm } = useFeedback();
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);
    const [menuPos, setMenuPos] = useState<{ top: number; right: number } | null>(null);
    const itemsPerPage = 10;

    useEffect(() => {
        fetchUsers();
    }, [currentPage]);

    const toggleMenu = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
        if (openMenuId === id) {
            setOpenMenuId(null);
        } else {
            const rect = e.currentTarget.getBoundingClientRect();
            setMenuPos({
                top: rect.bottom + 4,
                right: window.innerWidth - rect.right
            });
            setOpenMenuId(id);
        }
    };

    async function fetchUsers() {
        setLoading(true);
        try {
            const from = (currentPage - 1) * itemsPerPage;
            const to = from + itemsPerPage - 1;

            const { data, error, count } = await supabase
                .from('profiles')
                .select('*', { count: 'exact' })
                .order('full_name')
                .range(from, to);

            if (error) throw error;
            if (data) {
                setUsers(data);
                setTotalCount(count || 0);
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(id: string, name: string) {
        showConfirm(`Tem certeza que deseja excluir ${name}? Esta ação não pode ser desfeita e removerá o acesso de login.`, async () => {
            try {
                const { success, error } = await deleteEmployee(id);
                if (!success) throw new Error(error);
                showSuccess('Usuário excluído com sucesso!', 'Usuário Removido');
                fetchUsers();
            } catch (error: any) {
                showError('Erro ao excluir: ' + error.message, 'Erro ao Excluir');
            }
        }, 'Excluir Usuário');
    }


    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Equipe</h1>
                    <p className="text-neutral-500">Gestão de funcionários e permissões.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        href="/dashboard/settings?tab=access"
                        className="flex items-center gap-2 border border-neutral-300 bg-white text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 px-4 py-2 rounded-md font-medium text-sm transition-colors shadow-sm"
                    >
                        <ShieldCheck size={18} className="text-purple-600" />
                        Configurações de Acesso
                    </Link>
                    <Link
                        href="/dashboard/users/new"
                        className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800 font-medium text-sm transition-colors shadow-sm"
                    >
                        <UserPlus size={20} />
                        Novo Funcionário
                    </Link>
                </div>
            </div>

            <div className="bg-white rounded-md border border-neutral-200 overflow-visible">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Nome / CPF</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Cargo</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Admissão</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-200">
                            {users.map((user: any) => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-neutral-900">{user.full_name}</div>
                                        <div className="text-xs text-neutral-500">{user.email}</div>
                                        <div className="text-xs text-neutral-400">{user.cpf}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            (user.role?.toLowerCase() === 'admin' || user.role?.toLowerCase() === 'administrador' || user.email === 'admin@rendacafe.com')
                                            ? 'bg-purple-100 text-purple-800'
                                            : 'bg-green-100 text-green-800'
                                            }`}>
                                            <Shield size={12} />
                                            {(user.role?.toLowerCase() === 'admin' || user.role?.toLowerCase() === 'administrador' || user.email === 'admin@rendacafe.com') 
                                                ? 'Administrador' 
                                                : 'Funcionário'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                                        {user.admission_date ? new Date(user.admission_date).toLocaleDateString('pt-BR') : 'Não informada'}
                                    </td>

                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end items-center">
                                            <button 
                                                onClick={(e) => toggleMenu(e, user.id)}
                                                className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-md transition-colors"
                                                title="Menu de Ações"
                                            >
                                                <MoreVertical size={18} />
                                            </button>

                                            {openMenuId === user.id && menuPos && (
                                                <>
                                                    <div className="fixed inset-0 z-40" onClick={() => setOpenMenuId(null)} />
                                                    <div 
                                                        style={{ top: `${menuPos.top}px`, right: `${menuPos.right}px` }}
                                                        className="fixed w-56 bg-white rounded-lg shadow-xl border border-neutral-200 py-1 z-50 text-left animate-in fade-in zoom-in-95 duration-100"
                                                    >
                                                        <Link
                                                            href={`/dashboard/users/${user.id}`}
                                                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 transition-colors"
                                                            onClick={() => setOpenMenuId(null)}
                                                        >
                                                            <Edit size={16} className="text-blue-600" />
                                                            Editar
                                                        </Link>
                                                        <Link
                                                            href="/dashboard/settings?tab=access"
                                                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 transition-colors"
                                                            onClick={() => setOpenMenuId(null)}
                                                        >
                                                            <ShieldCheck size={16} className="text-purple-600" />
                                                            Permissões de Acesso
                                                        </Link>
                                                        <div className="my-1 border-t border-neutral-100" />
                                                        <button
                                                            onClick={() => {
                                                                setOpenMenuId(null);
                                                                handleDelete(user.id, user.full_name);
                                                            }}
                                                            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 text-left transition-colors font-medium"
                                                        >
                                                            <Trash2 size={16} />
                                                            Excluir Usuário
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                    {users.map((user: any) => (
                        <div key={user.id} className="p-4 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-neutral-900">{user.full_name}</h3>
                                    <p className="text-xs text-neutral-500">{user.email}</p>
                                </div>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                    (user.role?.toLowerCase() === 'admin' || user.role?.toLowerCase() === 'administrador' || user.email === 'admin@rendacafe.com')
                                    ? 'bg-purple-100 text-purple-800'
                                    : 'bg-green-100 text-green-800'
                                    }`}>
                                    <Shield size={12} />
                                    {(user.role?.toLowerCase() === 'admin' || user.role?.toLowerCase() === 'administrador' || user.email === 'admin@rendacafe.com') 
                                        ? 'Admin' 
                                        : 'Func'}
                                </span>
                            </div>
                             <div className="flex justify-between items-center text-sm text-neutral-500">
                                <span>Admissão: {user.admission_date ? new Date(user.admission_date).toLocaleDateString('pt-BR') : 'Não informada'}</span>
                                <div className="flex gap-3">
                                    <Link 
                                        href={`/dashboard/users/${user.id}`}
                                        className="text-blue-600 hover:text-blue-900 flex items-center gap-1 font-medium"
                                    >
                                        <Edit size={16} /> Editar
                                    </Link>
                                    <button 
                                        onClick={() => handleDelete(user.id, user.full_name)}
                                        className="text-red-600 hover:text-red-900 flex items-center gap-1 font-medium"
                                    >
                                        <Trash2 size={16} /> Excluir
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                
                <Pagination 
                    currentPage={currentPage}
                    totalPages={Math.ceil(totalCount / itemsPerPage)}
                    onPageChange={setCurrentPage}
                    totalItems={totalCount}
                    itemsPerPage={itemsPerPage}
                />
            </div>
        </div>
    );
}
