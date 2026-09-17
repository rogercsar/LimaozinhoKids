'use client';
import { useState, useEffect } from 'react';
import { Truck, Plus, Phone, Mail, MessageCircle, Building2, Trash2, Edit, Eye, Search, X, Loader2 } from 'lucide-react';
import { WhatsAppActionMenu } from '@/components/whatsapp/WhatsAppActionMenu';

import { supabase } from '@/lib/supabase';
import { Pagination } from '@/components/ui/Pagination';
import Link from 'next/link';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function SuppliersPage() {
    const { confirm, toast } = useFeedback();
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const itemsPerPage = 10;

    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setCurrentPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        fetchSuppliers();
    }, [currentPage, debouncedSearch]);

    const fetchSuppliers = async () => {
        setLoading(true);
        try {
            const from = (currentPage - 1) * itemsPerPage;
            const to = from + itemsPerPage - 1;

            let query = supabase
                .from('suppliers')
                .select('*', { count: 'exact' });

            if (debouncedSearch.trim()) {
                const term = debouncedSearch.trim();
                query = query.or(`name.ilike.%${term}%,cnpj.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%,contact_name.ilike.%${term}%`);
            }

            const { data, error, count } = await query
                .order('name')
                .range(from, to);

            if (error) throw error;
            if (data) {
                setSuppliers(data);
                setTotalCount(count || 0);
            } else {
                setSuppliers([]);
                setTotalCount(0);
            }
        } catch (error) {
            console.error('Error fetching suppliers:', error);
            setSuppliers([]);
            setTotalCount(0);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        const ok = await confirm({
            title: 'Excluir Fornecedor',
            message: 'Tem certeza que deseja excluir este fornecedor? Esta ação é irreversível.',
            confirmText: 'Sim, excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (!ok) return;

        try {
            const { error } = await supabase.from('suppliers').delete().eq('id', id);
            if (error) throw error;
            toast.success('Fornecedor excluído com sucesso!');
            fetchSuppliers();
        } catch (error: any) {
            console.error('Error deleting supplier:', error);
            toast.error('Erro ao excluir fornecedor: ' + error.message);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Fornecedores</h1>
                    <p className="text-neutral-500">Gestão de parceiros e compras.</p>
                </div>
                <Link
                    href="/dashboard/suppliers/new"
                    className="flex items-center justify-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800 transition-colors"
                >
                    <Plus size={20} />
                    Novo Fornecedor
                </Link>
            </div>

            {/* Search Input Bar */}
            <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                    <input
                        type="text"
                        placeholder="Buscar por nome, CNPJ, e-mail, telefone ou contato..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-10 py-2.5 bg-neutral-50 border border-neutral-200 rounded-lg text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all"
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-200 transition-colors"
                            title="Limpar busca"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-md border border-neutral-200">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Fornecedor</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">CNPJ</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Contato</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-200">
                            {suppliers.map((s: any) => (
                                <tr key={s.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-neutral-100 rounded-lg">
                                                <Truck className="w-4 h-4 text-neutral-700" />
                                            </div>
                                            <div className="text-sm font-medium text-neutral-900">{s.name}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                                        {s.cnpj || '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex flex-col">
                                                {s.phone && <span className="text-sm font-medium text-neutral-900">{s.phone}</span>}
                                                {s.email && <span className="text-xs text-neutral-500">{s.email}</span>}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                {s.phone && (
                                                    <a href={`tel:${s.phone}`} title="Ligar" className="p-1.5 bg-neutral-100 text-neutral-600 rounded-md hover:bg-neutral-200 transition-colors">
                                                        <Phone size={14} />
                                                    </a>
                                                )}
                                                {s.phone && (
                                                    <WhatsAppActionMenu phone={s.phone} name={s.name} />
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end gap-2 items-center">
                                            <Link href={`/dashboard/suppliers/${s.id}`} title="Ver Detalhes" className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors">
                                                <Eye size={16} />
                                            </Link>
                                            <Link href={`/dashboard/suppliers/${s.id}/edit`} className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-lg transition-colors">
                                            <Edit size={16} />
                                        </Link>
                                            <button onClick={() => handleDelete(s.id)} className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                    {suppliers.map((s: any) => (
                        <div key={s.id} className="p-4 space-y-3">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-neutral-100 rounded-lg">
                                        <Truck className="w-4 h-4 text-neutral-700" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-neutral-900">{s.name}</h3>
                                        {s.cnpj && <p className="text-xs text-neutral-500">CNPJ: {s.cnpj}</p>}
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <div className="flex gap-2">
                                        <Link href={`/dashboard/suppliers/${s.id}`} title="Ver Detalhes" className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors">
                                            <Eye size={16} />
                                        </Link>
                                        <Link href={`/dashboard/suppliers/${s.id}/edit`} className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-lg transition-colors">
                                            <Edit size={16} />
                                        </Link>
                                        <button onClick={() => handleDelete(s.id)} className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                </div>

                            </div>
                            
                            <div className="grid grid-cols-2 gap-2 pt-2">
                                <a href={`tel:${s.phone}`} className="flex items-center justify-center gap-1.5 py-2 bg-neutral-100 text-neutral-700 rounded-lg text-xs font-bold hover:bg-neutral-200 transition-colors">
                                    <Phone size={14} /> Ligar
                                </a>
                                <WhatsAppActionMenu phone={s.phone} variant="button" />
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
