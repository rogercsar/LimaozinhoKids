'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { UserPlus, Trash2, Shield } from 'lucide-react';
import Link from 'next/link';

export default function UsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    async function fetchUsers() {
        try {
            // Mock fetch combined with Supabase for demo
            setUsers([
                { id: '1', full_name: 'Admin Demo', email: 'admin@rendacafe.com', role: 'admin', cpf: '000.000.000-00', admission_date: '2023-01-01' },
                { id: '2', full_name: 'Maria Vendedora', email: 'maria@rendacafe.com', role: 'employee', cpf: '111.111.111-11', admission_date: '2023-06-15' },
            ]);
        } finally {
            setLoading(false);
        }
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
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-neutral-900">{user.full_name}</div>
                                        <div className="text-xs text-neutral-500">{user.email}</div>
                                        <div className="text-xs text-neutral-400">{user.cpf}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'admin'
                                            ? 'bg-purple-100 text-purple-800'
                                            : 'bg-green-100 text-green-800'
                                            }`}>
                                            <Shield size={12} />
                                            {user.role === 'admin' ? 'Administrador' : 'Funcionário'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                                        {user.admission_date}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button className="text-red-600 hover:text-red-900"><Trash2 size={18} /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                    {users.map((user) => (
                        <div key={user.id} className="p-4 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-neutral-900">{user.full_name}</h3>
                                    <p className="text-xs text-neutral-500">{user.email}</p>
                                </div>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'admin'
                                    ? 'bg-purple-100 text-purple-800'
                                    : 'bg-green-100 text-green-800'
                                    }`}>
                                    <Shield size={12} />
                                    {user.role === 'admin' ? 'Amb' : 'Func'}
                                </span>
                            </div>
                            <div className="flex justify-between items-center text-sm text-neutral-500">
                                <span>Admissão: {user.admission_date}</span>
                                <button className="text-red-600 hover:text-red-900 flex items-center gap-1">
                                    <Trash2 size={16} /> Excluir
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
