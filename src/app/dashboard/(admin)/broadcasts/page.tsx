'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Megaphone, Plus, Search, Eye } from 'lucide-react';
import { Pagination } from '@/components/ui/Pagination';
import Link from 'next/link';

export default function BroadcastsPage() {
    const [broadcasts, setBroadcasts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const itemsPerPage = 10;

    useEffect(() => {
        fetchBroadcasts();
    }, [currentPage]);

    const fetchBroadcasts = async () => {
        setLoading(true);
        try {
            const from = (currentPage - 1) * itemsPerPage;
            const to = from + itemsPerPage - 1;

            const { data, error, count } = await supabase
                .from('broadcasts')
                .select(`
                    id, message, created_at,
                    broadcast_recipients(count)
                `, { count: 'exact' })
                .order('created_at', { ascending: false })
                .range(from, to);
            
            if (error) throw error;
            
            // Tratamento do count retornado no JOIN
            const formatted = data?.map((b: any) => ({
                ...b,
                recipientsCount: b.broadcast_recipients?.[0]?.count || 0
            })) || [];

            setBroadcasts(formatted);
            setTotalCount(count || 0);
        } catch (error) {
            console.error('Error fetching broadcasts:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
                        <Megaphone className="text-neutral-900" size={24} />
                        Lista de Transmissão
                    </h1>
                    <p className="text-neutral-500">Histórico de disparos de mensagens.</p>
                </div>
                <Link
                    href="/dashboard/broadcasts/new"
                    className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800 transition-colors"
                >
                    <Plus size={20} />
                    Nova Transmissão
                </Link>
            </div>

            <div className="bg-white rounded-md border border-neutral-200">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Data</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Mensagem</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase tracking-wider">Destinatários</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-neutral-500 text-sm">Carregando transmissões...</td>
                                </tr>
                            ) : broadcasts.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-neutral-500 text-sm">Nenhuma transmissão encontrada.</td>
                                </tr>
                            ) : (
                                broadcasts.map(b => (
                                    <tr key={b.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900 font-medium">
                                            {new Date(b.created_at).toLocaleString('pt-BR')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-neutral-600 max-w-md truncate">
                                                {b.message}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500 text-center">
                                            <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full font-bold">
                                                {b.recipientsCount}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Link href={`/dashboard/broadcasts/${b.id}`} className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-lg transition-colors inline-block">
                                                <Eye size={16} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* Mobile Cards */}
                <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                    {loading ? (
                        <div className="p-8 text-center text-neutral-500 text-sm">Carregando transmissões...</div>
                    ) : broadcasts.length === 0 ? (
                        <div className="p-8 text-center text-neutral-500 text-sm">Nenhuma transmissão encontrada.</div>
                    ) : (
                        broadcasts.map(b => (
                            <div key={b.id} className="p-4 space-y-3">
                                <div className="flex justify-between items-start gap-4">
                                    <div className="space-y-1">
                                        <h3 className="font-bold text-neutral-900 text-sm">
                                            {new Date(b.created_at).toLocaleString('pt-BR')}
                                        </h3>
                                        <div>
                                            <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-[10px] font-bold">
                                                {b.recipientsCount} destinatários
                                            </span>
                                        </div>
                                    </div>
                                    <Link href={`/dashboard/broadcasts/${b.id}`} className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-lg transition-colors inline-flex shrink-0">
                                        <Eye size={16} />
                                    </Link>
                                </div>
                                <div className="text-sm text-neutral-600 line-clamp-3 bg-neutral-50 p-2.5 rounded-lg italic">
                                    "{b.message}"
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {totalCount > 0 && (
                    <Pagination 
                        currentPage={currentPage}
                        totalPages={Math.ceil(totalCount / itemsPerPage)}
                        onPageChange={setCurrentPage}
                        totalItems={totalCount}
                        itemsPerPage={itemsPerPage}
                    />
                )}
            </div>
        </div>
    );
}
