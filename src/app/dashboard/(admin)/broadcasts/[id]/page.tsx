'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Megaphone, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function BroadcastDetailsPage({ params }: { params: { id: string } }) {
    const [broadcast, setBroadcast] = useState<any>(null);
    const [recipients, setRecipients] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [params.id]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch broadcast info
            const { data: bData, error: bError } = await supabase
                .from('broadcasts')
                .select('*')
                .eq('id', params.id)
                .single();
            
            if (bError) throw bError;
            setBroadcast(bData);

            // Fetch recipients
            const { data: rData, error: rError } = await supabase
                .from('broadcast_recipients')
                .select(`
                    id, status,
                    customer:customers(id, name, phone, whatsapp)
                `)
                .eq('broadcast_id', params.id);
            
            if (rError) throw rError;
            setRecipients(rData || []);

        } catch (error) {
            console.error('Error fetching broadcast details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSendWhatsAppWeb = async (recipient: any) => {
        const phone = recipient.customer?.whatsapp || recipient.customer?.phone;
        if (!phone) return;

        // Limpa o número para conter apenas dígitos
        let cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length <= 11) {
            if (cleanPhone.startsWith('0')) cleanPhone = cleanPhone.substring(1);
            cleanPhone = `55${cleanPhone}`;
        }

        let fullMessage = broadcast.message;
        if (broadcast.link) {
            fullMessage += `\n\n${broadcast.link}`;
        }
        if (broadcast.image_url) {
            fullMessage += `\n\n(Imagem anexa na transmissão: abra o sistema ou envie a imagem manualmente)`;
        }

        const encodedMessage = encodeURIComponent(fullMessage);
        const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMessage}`;
        
        // Abre em nova aba
        window.open(url, '_blank');

        // Atualiza o status para 'sent' no banco de dados
        if (recipient.status === 'pending') {
            try {
                await supabase
                    .from('broadcast_recipients')
                    .update({ status: 'sent', sent_at: new Date().toISOString() })
                    .eq('id', recipient.id);
                
                // Atualiza o estado local
                setRecipients(prev => prev.map(r => 
                    r.id === recipient.id ? { ...r, status: 'sent' } : r
                ));
            } catch (error) {
                console.error('Erro ao atualizar status:', error);
            }
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-neutral-500">Carregando detalhes...</div>;
    }

    if (!broadcast) {
        return <div className="p-8 text-center text-red-500">Transmissão não encontrada.</div>;
    }

    const sentCount = recipients.filter(r => r.status === 'sent').length;
    const pendingCount = recipients.filter(r => r.status === 'pending').length;

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-12">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/broadcasts" className="text-neutral-500 hover:text-neutral-900 transition-colors p-2 bg-neutral-100 rounded-full hover:bg-neutral-200">
                    <ArrowLeft size={20} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
                        <Megaphone className="text-blue-600" size={24} />
                        Detalhes da Transmissão
                    </h1>
                    <p className="text-neutral-500">Disparo manual de links individuais pelo WhatsApp Web.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Resumo da Transmissão */}
                <div className="md:col-span-1 space-y-4">
                    <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-500 mb-4 border-b border-neutral-100 pb-2">Conteúdo</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-neutral-400 mb-1">Data de Criação</p>
                                <p className="text-sm font-medium text-neutral-900">{new Date(broadcast.created_at).toLocaleString('pt-BR')}</p>
                            </div>
                            <div>
                                <p className="text-xs text-neutral-400 mb-1">Mensagem</p>
                                <div className="text-sm text-neutral-700 bg-neutral-50 p-3 rounded-lg whitespace-pre-wrap">
                                    {broadcast.message}
                                </div>
                            </div>
                            {broadcast.link && (
                                <div>
                                    <p className="text-xs text-neutral-400 mb-1">Link Anexo</p>
                                    <a href={broadcast.link} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline break-all">
                                        {broadcast.link}
                                    </a>
                                </div>
                            )}
                            {broadcast.image_url && (
                                <div>
                                    <p className="text-xs text-neutral-400 mb-1">Imagem Anexa</p>
                                    <img src={broadcast.image_url} alt="Anexo" className="w-full h-auto rounded-lg border border-neutral-200" />
                                    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                                        <AlertCircle size={14} /> Imagens não são enviadas automaticamente pelo link do WhatsApp Web. Você precisará copiá-la.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-neutral-900 p-5 rounded-xl border border-neutral-800 shadow-sm text-white">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-400 mb-4 border-b border-neutral-700 pb-2">Status de Envio</h2>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm">Enviados</span>
                            <span className="text-lg font-bold text-green-400">{sentCount}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm">Pendentes</span>
                            <span className="text-lg font-bold text-amber-400">{pendingCount}</span>
                        </div>
                        <div className="mt-4 pt-4 border-t border-neutral-700">
                            <div className="w-full bg-neutral-800 rounded-full h-2.5">
                                <div className="bg-green-500 h-2.5 rounded-full transition-all" style={{ width: `${recipients.length > 0 ? (sentCount / recipients.length) * 100 : 0}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lista de Destinatários */}
                <div className="md:col-span-2">
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col h-full min-h-[500px]">
                        <div className="p-4 border-b border-neutral-100 bg-neutral-50 flex justify-between items-center">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-700">Destinatários ({recipients.length})</h2>
                            <span className="text-xs text-neutral-500 bg-white px-2 py-1 rounded-md border border-neutral-200">
                                Clique no botão de enviar para abrir o WhatsApp Web de cada cliente.
                            </span>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto">
                            <table className="min-w-full divide-y divide-neutral-200">
                                <thead className="bg-white sticky top-0 z-10 shadow-sm">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Cliente</th>
                                        <th className="px-6 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-neutral-500 uppercase tracking-wider">Ação</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-neutral-100">
                                    {recipients.map(r => (
                                        <tr key={r.id} className={r.status === 'sent' ? 'bg-green-50/30' : 'hover:bg-neutral-50 transition-colors'}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <p className="text-sm font-bold text-neutral-900">{r.customer?.name}</p>
                                                <p className="text-xs text-neutral-500">{r.customer?.whatsapp || r.customer?.phone}</p>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center">
                                                {r.status === 'sent' ? (
                                                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-2.5 py-1 rounded-full text-xs font-bold">
                                                        <CheckCircle2 size={12} /> Enviado
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full text-xs font-bold">
                                                        Pendente
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <button
                                                    onClick={() => handleSendWhatsAppWeb(r)}
                                                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors shadow-sm
                                                        ${r.status === 'sent' 
                                                            ? 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-neutral-200' 
                                                            : 'bg-green-600 text-white hover:bg-green-700 shadow-green-600/20'
                                                        }`}
                                                >
                                                    <Send size={14} />
                                                    {r.status === 'sent' ? 'Reenviar' : 'Enviar Agora'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
