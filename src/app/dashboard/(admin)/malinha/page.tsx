'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, FileText, Calendar, Plus, Archive, ChevronRight, Search, X, Loader2, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Pagination } from '@/components/ui/Pagination';

type Tab = 'events' | 'quotes';

export default function MalinhaPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>('events');
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [list, setList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const itemsPerPage = 10;

    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setCurrentPage(1);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const targetType = activeTab === 'events' ? 'event' : 'quote';

                // Buscar do Supabase (fonte única de verdade)
                let query = supabase
                    .from('events_quotes')
                    .select('*', { count: 'exact' })
                    .eq('type', targetType)
                    .order('created_at', { ascending: false });

                if (debouncedSearch.trim()) {
                    const term = `%${debouncedSearch.trim()}%`;
                    query = query.or(`title.ilike.${term},customer_name.ilike.${term},location.ilike.${term}`);
                }

                const from = (currentPage - 1) * itemsPerPage;
                query = query.range(from, from + itemsPerPage - 1);

                const { data: dbData, error, count } = await query;

                if (error) {
                    console.error('Erro ao carregar eventos/orçamentos:', error.message);
                    setList([]);
                    setTotalCount(0);
                } else {
                    setList(dbData || []);
                    setTotalCount(count || 0);
                }

            } catch (error) {
                console.error('Erro ao carregar eventos/orçamentos:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [activeTab, currentPage, debouncedSearch]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
                        <Briefcase className="text-neutral-900" size={26} /> Campanhas e Orçamentos
                    </h1>
                    <p className="text-xs text-neutral-500 mt-0.5">Gerencie campanhas de vendas, eventos, malinhas e orçamentos para clientes.</p>
                </div>
                <button
                    onClick={() => router.push(`/dashboard/malinha/new?type=${activeTab === 'events' ? 'event' : 'quote'}`)}
                    className="flex items-center justify-center gap-2 bg-neutral-900 text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-black transition-all shadow-md"
                >
                    <Plus size={18} />
                    <span>Novo {activeTab === 'events' ? 'Campanha / Evento' : 'Orçamento'}</span>
                </button>
            </div>

            {/* Tabs & Filter */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-2 rounded-2xl border border-neutral-200 shadow-xs">
                <div className="flex p-1 bg-neutral-100 rounded-xl w-full sm:w-auto">
                    <button
                        onClick={() => {
                            setActiveTab('events');
                            setCurrentPage(1);
                        }}
                        className={`flex-1 sm:flex-none flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                            activeTab === 'events' ? 'bg-neutral-900 text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                    >
                        <Calendar size={16} /> Campanhas / Eventos
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('quotes');
                            setCurrentPage(1);
                        }}
                        className={`flex-1 sm:flex-none flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                            activeTab === 'quotes' ? 'bg-neutral-900 text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
                        }`}
                    >
                        <FileText size={16} /> Orçamentos
                    </button>
                </div>

                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                    <input
                        type="text"
                        placeholder="Buscar por título ou cliente..."
                        className="w-full pl-9 pr-8 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                        <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                        >
                            <X size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* Event List */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-16 text-neutral-400 gap-2">
                    <Loader2 className="animate-spin text-neutral-500" size={32} />
                    <span className="text-xs font-medium">Carregando malinhas...</span>
                </div>
            ) : list.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {list.map((item: any) => {
                        const itemsList = Array.isArray(item.items) ? item.items : [];
                        const itemsCount = itemsList.reduce((acc: number, i: any) => acc + (i.quantity || 1), 0);
                        const totalValue = Number(item.total_amount || item.total || 0);

                        return (
                            <div
                                key={item.id}
                                className="bg-white p-5 rounded-2xl border border-neutral-200 hover:border-neutral-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
                                onClick={() => router.push(`/dashboard/malinha/${item.id}`)}
                            >
                                <div>
                                    <div className="flex justify-between items-start mb-3">
                                        <div className={`p-2 rounded-xl ${activeTab === 'events' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                            {activeTab === 'events' ? <Calendar size={18} /> : <FileText size={18} />}
                                        </div>
                                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                                            item.status === 'active' || !item.status ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'
                                        }`}>
                                            {item.status === 'active' || !item.status ? 'ATIVO' : 'INATIVO'}
                                        </span>
                                    </div>

                                    <h3 className="font-bold text-neutral-900 mb-1 group-hover:text-blue-600 transition-colors text-sm">
                                        {item.title}
                                    </h3>

                                    {activeTab === 'events' ? (
                                        <>
                                            {item.responsible && (
                                                <p className="text-xs font-semibold text-neutral-600 flex items-center gap-1.5 mb-1">
                                                    <User size={12} className="text-neutral-400" />
                                                    {item.responsible}
                                                </p>
                                            )}
                                            <p className="text-xs text-neutral-500 mb-2 flex items-center gap-1.5">
                                                <Calendar size={12} className="text-neutral-400" />
                                                <span>
                                                    {item.start_date ? new Date(item.start_date + 'T12:00:00').toLocaleDateString('pt-BR') : (item.event_date ? new Date(item.event_date + 'T12:00:00').toLocaleDateString('pt-BR') : 'Sem data')}
                                                    {item.end_date ? ` até ${new Date(item.end_date + 'T12:00:00').toLocaleDateString('pt-BR')}` : ''}
                                                </span>
                                            </p>
                                            {Number(item.target_amount || 0) > 0 && (
                                                <div className="mb-3 px-2 py-1 bg-amber-50 rounded-lg border border-amber-200/60 inline-flex items-center gap-1.5">
                                                    <span className="text-[10px] font-bold text-amber-800">Meta:</span>
                                                    <span className="text-[11px] font-black text-amber-900">
                                                        {Number(item.target_amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                    </span>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            {(item.customer_name || item.client) && (
                                                <p className="text-xs font-semibold text-neutral-600 flex items-center gap-1.5 mb-2">
                                                    <User size={12} className="text-neutral-400" />
                                                    {item.customer_name || item.client}
                                                </p>
                                            )}
                                            <p className="text-xs text-neutral-400 mb-4">
                                                Data: {new Date(item.event_date || item.created_at).toLocaleDateString('pt-BR')}
                                            </p>
                                        </>
                                    )}
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t border-neutral-100 text-xs">
                                    <span className="font-bold text-neutral-700">
                                        {itemsCount > 0 ? `${itemsCount} peças` : '0 peças'}
                                    </span>
                                    <span className="font-black text-neutral-900">
                                        {totalValue > 0 ? totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'R$ 0,00'}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="col-span-full py-16 text-center text-neutral-500 bg-white rounded-2xl border border-neutral-200 border-dashed space-y-3">
                    <div className="inline-flex p-4 bg-neutral-50 rounded-full text-neutral-400">
                        <Archive size={32} />
                    </div>
                    <div>
                        <p className="font-bold text-neutral-900 text-sm">Nenhum {activeTab === 'events' ? 'evento' : 'orçamento'} encontrado.</p>
                        <p className="text-xs text-neutral-400 mt-0.5">Crie novos eventos de malinhas enviadas para acompanhar seu estoque com clientes.</p>
                    </div>
                    <button 
                        onClick={() => router.push(`/dashboard/malinha/new?type=${activeTab === 'events' ? 'event' : 'quote'}`)}
                        className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold hover:bg-black transition-colors inline-flex items-center gap-1.5 shadow-sm"
                    >
                        <Plus size={14} /> Criar novo {activeTab === 'events' ? 'Evento' : 'Orçamento'}
                    </button>
                </div>
            )}

            {totalCount > itemsPerPage && (
                <div className="mt-6">
                    <Pagination 
                        currentPage={currentPage}
                        totalPages={Math.ceil(totalCount / itemsPerPage)}
                        onPageChange={setCurrentPage}
                        totalItems={totalCount}
                        itemsPerPage={itemsPerPage}
                    />
                </div>
            )}
        </div>
    );
}
