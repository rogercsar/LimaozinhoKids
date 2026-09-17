'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, UserPlus, Phone, MapPin, Mail, MessageCircle, Trash2, Edit, Eye, AlertCircle, X, Loader2, Cake } from 'lucide-react';
import { WhatsAppActionMenu } from '@/components/whatsapp/WhatsAppActionMenu';
import { Pagination } from '@/components/ui/Pagination';
import { useFeedback } from '@/components/ui/FeedbackModal';

import Link from 'next/link';

export default function CustomersPage() {
    const { confirm, toast } = useFeedback();
    const [customers, setCustomers] = useState<any[]>([]);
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
        fetchCustomers();
    }, [currentPage, debouncedSearch]);

    const fetchCustomers = async () => {
        setLoading(true);
        try {
            const from = (currentPage - 1) * itemsPerPage;
            const to = from + itemsPerPage - 1;

            let query = supabase
                .from('customers')
                .select('*', { count: 'exact' });

            if (debouncedSearch.trim()) {
                const term = debouncedSearch.trim();
                query = query.or(`name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%,whatsapp.ilike.%${term}%,address.ilike.%${term}%`);
            }

            const { data: customersData, error: customersError, count } = await query
                .order('name')
                .range(from, to);
            
            if (customersError) throw customersError;

            if (customersData && customersData.length > 0) {
                const customerIds = customersData.map((c: any) => c.id);

                // Buscar vendas apenas para os clientes da página atual
                const { data: salesData, error: salesError } = await supabase
                    .from('sales')
                    .select('customer_id, created_at')
                    .in('customer_id', customerIds)
                    .order('created_at', { ascending: false });

                if (salesError) throw salesError;

                // Mapear última compra de cada cliente
                const latestSales = new Map();
                salesData?.forEach((sale: any) => {
                    if (sale.customer_id && !latestSales.has(sale.customer_id)) {
                        latestSales.set(sale.customer_id, new Date(sale.created_at));
                    }
                });

                const now = new Date();

                const processed = customersData.map((c: any) => {
                    const lastSale = latestSales.get(c.id);
                    let daysSinceLastPurchase = null;

                    if (lastSale) {
                        const diffTime = Math.abs(now.getTime() - lastSale.getTime());
                        daysSinceLastPurchase = Math.floor(diffTime / (1000 * 60 * 60 * 24));
                    }

                    return {
                        ...c,
                        lastSaleDate: lastSale || null,
                        daysSinceLastPurchase
                    };
                });

                setCustomers(processed);
            } else {
                setCustomers([]);
            }

            setTotalCount(count || 0);
        } catch (error) {
            console.error('Error fetching customers:', error);
            setCustomers([]);
            setTotalCount(0);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        const ok = await confirm({
            title: 'Excluir Cliente',
            message: 'Tem certeza que deseja excluir este cliente? Esta ação é permanente.',
            confirmText: 'Sim, excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (!ok) return;

        try {
            const { error } = await supabase.from('customers').delete().eq('id', id);
            if (error) throw error;
            toast.success('Cliente excluído com sucesso!');
            fetchCustomers();
        } catch (error: any) {
            console.error('Error deleting customer:', error);
            toast.error('Erro ao excluir cliente. Verifique se ele possui vendas vinculadas.');
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Clientes</h1>
                    <p className="text-neutral-500">Gestão de relacionamento e histórico.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Link
                        href="/dashboard/customers/birthdays"
                        className="flex items-center justify-center gap-2 bg-pink-50 border border-pink-200 text-pink-700 hover:bg-pink-100 font-bold px-4 py-2 rounded-md transition-colors text-sm"
                    >
                        <Cake size={18} className="text-pink-600" />
                        Aniversariantes
                    </Link>
                    <Link
                        href="/dashboard/customers/new"
                        className="flex items-center justify-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800 transition-colors text-sm font-medium"
                    >
                        <UserPlus size={18} />
                        Novo Cliente
                    </Link>
                </div>
            </div>

            {/* Search Input Bar */}
            <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
                <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
                    <input
                        type="text"
                        placeholder="Buscar por nome, telefone, whatsapp, e-mail ou endereço..."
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
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Nome</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Contato</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Endereço</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-200">
                            {customers.map(c => (
                                <tr key={c.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-neutral-900 flex items-center gap-2">
                                                {c.name}
                                                {c.status === 'inactive' || c.is_active === false && (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-700">
                                                        <AlertCircle size={10} /> Inativo
                                                    </span>
                                                )}
                                            </span>
                                            <div className="flex flex-col mt-1">
                                                {c.lastSaleDate ? (
                                                    <span className="text-xs text-neutral-500">Última compra: {c.lastSaleDate.toLocaleDateString('pt-BR')} ({c.daysSinceLastPurchase} dias)</span>
                                                ) : (
                                                    <span className="text-xs text-amber-500 font-medium">Sem compras registradas</span>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex flex-col">
                                                {(() => {
                                                    const displayPhone = c.whatsapp || (c.phone && !c.phone.includes('Calcinha:') ? c.phone : null);
                                                    return displayPhone ? (
                                                        <span className="text-sm font-medium text-neutral-900">{displayPhone}</span>
                                                    ) : (
                                                        <span className="text-xs text-neutral-400 italic">Sem telefone</span>
                                                    );
                                                })()}
                                                {c.email && <span className="text-xs text-neutral-500">{c.email}</span>}
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                {(() => {
                                                    const contactPhone = c.whatsapp || (c.phone && !c.phone.includes('Calcinha:') ? c.phone : null);
                                                    if (!contactPhone) return null;
                                                    return (
                                                        <>
                                                            <a href={`tel:${contactPhone}`} title="Ligar" className="p-1.5 bg-neutral-100 text-neutral-600 rounded-md hover:bg-neutral-200 transition-colors">
                                                                <Phone size={14} />
                                                            </a>
                                                            <WhatsAppActionMenu phone={contactPhone} name={c.name} />
                                                        </>
                                                    );
                                                })()}
                                                {c.email && (
                                                    <a href={`mailto:${c.email}`} title="Email" className="p-1.5 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors">
                                                        <Mail size={14} />
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{c.address}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex justify-end gap-2 items-center">
                                            <Link href={`/dashboard/customers/${c.id}`} title="Ver Detalhes" className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors">
                                                <Eye size={16} />
                                            </Link>
                                            <Link href={`/dashboard/customers/${c.id}/edit`} className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-lg transition-colors">
                                            <Edit size={16} />
                                        </Link>
                                            <button onClick={() => handleDelete(c.id)} className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                        </div>


                                    </td>

                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                    {customers.map(c => (
                        <div key={c.id} className="p-4 space-y-3">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-neutral-900 flex items-center flex-wrap gap-2">
                                        {c.name}
                                        {(c.status === 'inactive' || c.is_active === false) && (
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-red-100 text-red-700">
                                                <AlertCircle size={10} /> Inativo
                                            </span>
                                        )}
                                    </h3>
                                    <div className="mt-1 space-y-0.5">
                                        {c.lastSaleDate ? (
                                            <p className="text-[10px] text-neutral-500">Última compra: {c.lastSaleDate.toLocaleDateString('pt-BR')} ({c.daysSinceLastPurchase} dias)</p>
                                        ) : (
                                            <p className="text-[10px] text-amber-500 font-bold uppercase">Sem compras</p>
                                        )}
                                        {c.email && <p className="text-xs text-neutral-500">{c.email}</p>}
                                        {(() => {
                                            const contactPhone = c.whatsapp || (c.phone && !c.phone.includes('Calcinha:') ? c.phone : null);
                                            return contactPhone ? (
                                                <p className="text-sm font-medium text-neutral-700">{contactPhone}</p>
                                            ) : null;
                                        })()}
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <div className="flex gap-2">
                                        <Link href={`/dashboard/customers/${c.id}`} className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors">
                                            <Eye size={16} />
                                        </Link>
                                        <Link href={`/dashboard/customers/${c.id}/edit`} className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-lg transition-colors">
                                            <Edit size={16} />
                                        </Link>
                                        <button onClick={() => handleDelete(c.id)} className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                </div>



                            </div>
                            
                            {c.address && (
                                <div className="text-xs text-neutral-600 flex items-center gap-1.5 bg-neutral-50 p-2 rounded-lg">
                                    <MapPin size={14} className="shrink-0" /> <span className="truncate">{c.address}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-3 gap-2 pt-2">
                                {(() => {
                                    const contactPhone = c.whatsapp || (c.phone && !c.phone.includes('Calcinha:') ? c.phone : null);
                                    if (!contactPhone) return <div className="col-span-2 text-xs text-neutral-400 italic flex items-center justify-center bg-neutral-50 rounded-lg">Sem telefone</div>;
                                    return (
                                        <>
                                            <a href={`tel:${contactPhone}`} className="flex items-center justify-center gap-1.5 py-2 bg-neutral-100 text-neutral-700 rounded-lg text-xs font-bold hover:bg-neutral-200 transition-colors">
                                                <Phone size={14} /> Ligar
                                            </a>
                                            <WhatsAppActionMenu phone={contactPhone} variant="button" />
                                        </>
                                    );
                                })()}
                                <a href={`mailto:${c.email || ''}`} className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors ${c.email ? 'bg-blue-100 text-blue-700 hover:bg-blue-200' : 'bg-neutral-50 text-neutral-400 cursor-not-allowed'}`} onClick={(e) => !c.email && e.preventDefault()}>
                                    <Mail size={14} /> E-mail
                                </a>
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

