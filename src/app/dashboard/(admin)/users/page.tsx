'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { UserPlus, Trash2, Shield, Edit } from 'lucide-react';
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
    const itemsPerPage = 10;

    useEffect(() => {
        fetchUsers();
    }, [currentPage]);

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
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Equipe</h1>
                    <p className="text-neutral-500">Gestão de funcionários e permissões.</p>
                </div>
                <Link
                    href="/dashboard/users/new"
                    className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800"
                >
                    <UserPlus size={20} />
                    Novo Funcionário
                </Link>
            </div>

            <div className="bg-white rounded-md border border-neutral-200 overflow-hidden">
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

                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-2">
                                        <Link 
                                            href={`/dashboard/users/${user.id}`}
                                            className="text-blue-600 hover:text-blue-900"
                                        >
                                            <Edit size={18} />
                                        </Link>
                                        <button 
                                            onClick={() => handleDelete(user.id, user.full_name)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            <Trash2 size={18} />
                                        </button>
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
                                <div className="flex gap-4">
                                    <Link 
                                        href={`/dashboard/users/${user.id}`}
                                        className="text-blue-600 hover:text-blue-900 flex items-center gap-1"
                                    >
                                        <Edit size={16} /> Editar
                                    </Link>
                                    <button 
                                        onClick={() => handleDelete(user.id, user.full_name)}
                                        className="text-red-600 hover:text-red-900 flex items-center gap-1"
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
