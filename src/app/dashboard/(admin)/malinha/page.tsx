'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Briefcase, FileText, Calendar, Plus, Archive, ChevronRight, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Pagination } from '@/components/ui/Pagination';
import { Loader2 } from 'lucide-react';

type Tab = 'events' | 'quotes';

export default function MalinhaPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<Tab>('events');
    const [searchTerm, setSearchTerm] = useState('');
    const [list, setList] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const itemsPerPage = 10;

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const from = (currentPage - 1) * itemsPerPage;
                const to = from + itemsPerPage - 1;

                const { data, error, count } = await supabase
                    .from('events_quotes')
                    .select('*', { count: 'exact' })
                    .eq('type', activeTab === 'events' ? 'event' : 'quote')
                    .order('created_at', { ascending: false })
                    .range(from, to);

                if (error) throw error;
                if (data) {
                    setList(data);
                    setTotalCount(count || 0);
                }
            } catch (error) {
                console.error('Error fetching events/quotes:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [activeTab, currentPage]);

    const filteredList = list.filter((item: any) => 
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
    );


    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Malinha</h1>
                    <p className="text-neutral-500">Gerencie seus eventos e orçamentos.</p>
                </div>
                <button
                    onClick={() => router.push('/dashboard/malinha/new')}
                    className="flex items-center justify-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-lg hover:bg-neutral-800 transition-colors"
                >
                    <Plus size={20} />
                    <span>Novo {activeTab === 'events' ? 'Evento' : 'Orçamento'}</span>
                </button>
            </div>

            {/* Tabs & Filter */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-2 rounded-xl border border-neutral-200">
                <div className="flex p-1 bg-neutral-100 rounded-lg w-full sm:w-auto">
                    <button
                        onClick={() => {
                            setActiveTab('events');
                            setCurrentPage(1);
                        }}
                        className={`flex-1 sm:flex-none flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'events' ? 'bg-white shadow text-neutral-900' : 'text-neutral-500 hover:text-neutral-900'
                            }`}
                    >
                        <Calendar size={16} />
                        Eventos
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('quotes');
                            setCurrentPage(1);
                        }}
                        className={`flex-1 sm:flex-none flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'quotes' ? 'bg-white shadow text-neutral-900' : 'text-neutral-500 hover:text-neutral-900'
                            }`}
                    >
                        <FileText size={16} />
                        Orçamentos
                    </button>
                </div>

                <div className="relative w-full sm:w-64">
                    <input
                        type="text"
                        placeholder="Buscar..."
                        className="w-full pl-10 pr-4 py-2 bg-transparent border-none focus:ring-0 text-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <Search className="absolute left-3 top-2.5 text-neutral-400" size={18} />
                </div>
            </div>

            {/* List */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredList.length > 0 ? (
                    filteredList.map((item: any) => (

                        <div
                            key={item.id}
                            className="bg-white p-5 rounded-xl border border-neutral-200 hover:border-neutral-400 hover:shadow-sm transition-all cursor-pointer group"
                            onClick={() => router.push(`/dashboard/malinha/${item.id}`)}
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className={`p-2 rounded-lg ${activeTab === 'events' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                    {activeTab === 'events' ? <Calendar size={20} /> : <FileText size={20} />}
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-bold ${item.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'}`}>
                                    {item.status === 'active' ? 'ATIVO' : 'INATIVO'}
                                </span>
                            </div>

                            <h3 className="font-bold text-neutral-900 mb-1 group-hover:text-blue-600 transition-colors">{item.title}</h3>
                            <p className="text-sm text-neutral-500 mb-4">{new Date(item.created_at).toLocaleDateString()}</p>


                            <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
                                <span className="text-xs font-medium text-neutral-500">
                                    {activeTab === 'events' ? `${item.items} itens` : `R$ ${item.total?.toFixed(2)}`}
                                </span>
                                <ChevronRight size={16} className="text-neutral-300 group-hover:text-neutral-500" />
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full py-12 text-center text-neutral-500 bg-white rounded-xl border border-neutral-200 border-dashed">
                        <div className="inline-flex p-4 bg-neutral-50 rounded-full mb-3">
                            <Archive size={24} className="text-neutral-400" />
                        </div>
                        <p>Nenhum {activeTab === 'events' ? 'evento' : 'orçamento'} encontrado.</p>
                        <button className="text-sm font-medium text-neutral-900 mt-2 hover:underline">
                            Criar novo
                        </button>
                    </div>
                )}
            </div>

            {loading ? (
                <div className="flex justify-center py-8">
                    <Loader2 className="animate-spin text-neutral-400" size={32} />
                </div>
            ) : (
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
