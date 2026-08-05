'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Megaphone, Plus, Search, Eye, Zap, Users, CheckCircle2, Clock, X } from 'lucide-react';
import { Pagination } from '@/components/ui/Pagination';
import Link from 'next/link';

export default function BroadcastsPage() {
    const [broadcasts, setBroadcasts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const itemsPerPage = 10;

    useEffect(() => {
        fetchBroadcasts();
    }, []);

    const fetchBroadcasts = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('broadcasts')
                .select(`
                    id, message, created_at, link, image_url,
                    broadcast_recipients(
                        id, status, sent_at,
                        customer:customers(id, name, phone, whatsapp)
                    )
                `)
                .order('created_at', { ascending: false });
            
            if (error) throw error;

            const formatted = data?.map((b: any) => {
                const recipients = b.broadcast_recipients || [];
                const sent = recipients.filter((r: any) => r.status === 'sent').length;
                const pending = recipients.filter((r: any) => r.status === 'pending').length;
                return {
                    ...b,
                    recipients,
                    totalRecipients: recipients.length,
                    sentCount: sent,
                    pendingCount: pending
                };
            }) || [];

            setBroadcasts(formatted);
        } catch (error) {
            console.error('Error fetching broadcasts:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filtragem por nome de contato, telefone ou conteúdo da mensagem
    const filteredBroadcasts = broadcasts.filter(b => {
        if (!searchTerm.trim()) return true;
        const term = searchTerm.toLowerCase().trim();
        const matchMessage = b.message?.toLowerCase().includes(term);
        const matchRecipient = b.recipients?.some((r: any) => 
            r.customer?.name?.toLowerCase().includes(term) ||
            r.customer?.phone?.includes(term) ||
            r.customer?.whatsapp?.includes(term)
        );
        return matchMessage || matchRecipient;
    });

    const totalFiltered = filteredBroadcasts.length;
    const paginatedBroadcasts = filteredBroadcasts.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
                        <Megaphone className="text-[#25D366]" size={24} />
                        Transmissões WhatsApp
                    </h1>
                    <p className="text-neutral-500 text-sm">Gerencie e envie disparos em massa via Evolution API ou WhatsApp Web.</p>
                </div>
                <Link
                    href="/dashboard/broadcasts/new"
                    className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2.5 rounded-xl font-bold text-xs hover:bg-black transition-colors shadow-sm"
                >
                    <Plus size={18} />
                    Nova Transmissão
                </Link>
            </div>

            {/* Barra de Pesquisa de Contato e Mensagem */}
            <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                    <input
                        type="text"
                        placeholder="Pesquisar por contato, telefone ou mensagem..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="w-full pl-10 pr-9 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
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
                <div className="text-xs text-neutral-500 font-medium self-end sm:self-center">
                    Exibindo <span className="font-bold text-neutral-900">{totalFiltered}</span> transmissão(ões)
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Data</th>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Mensagem</th>
                                <th className="px-6 py-3.5 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">Status do Envio</th>
                                <th className="px-6 py-3.5 text-right text-xs font-bold text-neutral-500 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-neutral-400 text-xs">Carregando transmissões...</td>
                                </tr>
                            ) : paginatedBroadcasts.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-neutral-500 text-xs">
                                        {searchTerm ? `Nenhuma transmissão encontrada para "${searchTerm}".` : 'Nenhuma transmissão cadastrada.'}
                                    </td>
                                </tr>
                            ) : (
                                paginatedBroadcasts.map(b => (
                                    <tr key={b.id} className="hover:bg-neutral-50/80 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-neutral-900 font-bold">
                                            {new Date(b.created_at).toLocaleString('pt-BR')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs text-neutral-700 max-w-xs lg:max-w-md truncate font-medium">
                                                {b.message}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <div className="inline-flex items-center gap-2">
                                                <span className="bg-green-100 text-green-800 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                                                    <CheckCircle2 size={12} /> {b.sentCount} enviados
                                                </span>
                                                {b.pendingCount > 0 && (
                                                    <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                                                        <Clock size={12} /> {b.pendingCount} pendentes
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-medium">
                                            <div className="flex items-center justify-end gap-2">
                                                {/* Botão Principal de Disparo via API */}
                                                <Link 
                                                    href={`/dashboard/broadcasts/${b.id}?autoSend=true`}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] hover:bg-[#1ebd5b] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                                                    title="Abrir e realizar disparo via API"
                                                >
                                                    <Zap size={14} />
                                                    <span>Disparar API</span>
                                                </Link>

                                                {/* Detalhes */}
                                                <Link 
                                                    href={`/dashboard/broadcasts/${b.id}`} 
                                                    className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-xl transition-colors inline-flex"
                                                    title="Ver Detalhes"
                                                >
                                                    <Eye size={16} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                
                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-neutral-100">
                    {loading ? (
                        <div className="p-8 text-center text-neutral-400 text-xs">Carregando transmissões...</div>
                    ) : paginatedBroadcasts.length === 0 ? (
                        <div className="p-8 text-center text-neutral-500 text-xs">Nenhuma transmissão encontrada.</div>
                    ) : (
                        paginatedBroadcasts.map(b => (
                            <div key={b.id} className="p-4 space-y-3">
                                <div className="flex justify-between items-start gap-4">
                                    <div>
                                        <h3 className="font-bold text-neutral-900 text-xs">
                                            {new Date(b.created_at).toLocaleString('pt-BR')}
                                        </h3>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                                {b.sentCount} enviados
                                            </span>
                                            {b.pendingCount > 0 && (
                                                <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                                                    {b.pendingCount} pendentes
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Link 
                                            href={`/dashboard/broadcasts/${b.id}?autoSend=true`}
                                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#25D366] text-white text-xs font-bold rounded-lg shadow-xs"
                                        >
                                            <Zap size={14} /> Disparar API
                                        </Link>
                                        <Link href={`/dashboard/broadcasts/${b.id}`} className="text-neutral-600 bg-neutral-100 p-1.5 rounded-lg shrink-0">
                                            <Eye size={16} />
                                        </Link>
                                    </div>
                                </div>
                                <div className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-xl italic border border-neutral-100">
                                    "{b.message}"
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {totalFiltered > 0 && (
                    <Pagination 
                        currentPage={currentPage}
                        totalPages={Math.ceil(totalFiltered / itemsPerPage)}
                        onPageChange={setCurrentPage}
                        totalItems={totalFiltered}
                        itemsPerPage={itemsPerPage}
                    />
                )}
            </div>
        </div>
    );
}
