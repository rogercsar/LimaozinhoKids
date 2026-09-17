'use client';
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Megaphone, Send, CheckCircle2, AlertCircle, Zap, Loader2, Pause, ExternalLink, RefreshCw, Smartphone, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function BroadcastDetailsPage() {
    const { confirm, toast } = useFeedback();
    const routeParams = useParams();
    const broadcastId = typeof routeParams?.id === 'string' ? routeParams.id : Array.isArray(routeParams?.id) ? routeParams.id[0] : '';
    const searchParams = useSearchParams();
    const autoSend = searchParams.get('autoSend') === 'true';

    const [broadcast, setBroadcast] = useState<any>(null);
    const [recipients, setRecipients] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [recipientSearch, setRecipientSearch] = useState('');

    // Evolution API Batch Sending State
    const [selectedInstance, setSelectedInstance] = useState<'rendacafe_1' | 'rendacafe_2' | 'rendacafe_3'>('rendacafe_1');
    const [isSendingAll, setIsSendingAll] = useState(false);
    const [sendingProgress, setSendingProgress] = useState<{ current: number; total: number; activeName: string }>({ current: 0, total: 0, activeName: '' });
    const [sendingRecipientId, setSendingRecipientId] = useState<string | null>(null);
    const stopRequestedRef = useRef(false);
    const autoSendTriggeredRef = useRef(false);

    useEffect(() => {
        if (broadcastId) {
            fetchData();
        }
    }, [broadcastId]);

    const fetchData = async () => {
        if (!broadcastId) return;
        setLoading(true);
        try {
            // Fetch broadcast info
            const { data: bData, error: bError } = await supabase
                .from('broadcasts')
                .select('*')
                .eq('id', broadcastId)
                .single();
            
            if (bError) throw bError;
            setBroadcast(bData);

            // Fetch recipients
            const { data: rData, error: rError } = await supabase
                .from('broadcast_recipients')
                .select(`
                    id, status, sent_at,
                    customer:customers(id, name, phone, whatsapp)
                `)
                .eq('broadcast_id', broadcastId);
            
            if (rError) throw rError;
            setRecipients(rData || []);

            // Disparo automático caso venha pela URL ?autoSend=true
            if (autoSend && !autoSendTriggeredRef.current) {
                const pending = (rData || []).filter((r: any) => r.status === 'pending');
                if (pending.length > 0) {
                    autoSendTriggeredRef.current = true;
                    setTimeout(() => {
                        handleSendAllViaApiCustom(rData || [], bData);
                    }, 500);
                }
            }

        } catch (error) {
            console.error('Erro ao carregar transmissão:', error);
        } finally {
            setLoading(false);
        }
    };

    // Envio individual via Evolution API
    const handleSendSingleViaApi = async (recipient: any) => {
        const phone = recipient.customer?.whatsapp || recipient.customer?.phone;
        if (!phone) {
            toast.warning('Cliente sem número de telefone cadastrado.');
            return;
        }

        let cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length >= 10 && !cleanPhone.startsWith('55')) {
            cleanPhone = `55${cleanPhone}`;
        }

        setSendingRecipientId(recipient.id);

        try {
            let fullMessage = broadcast.message;
            if (broadcast.link) {
                fullMessage += `\n\n${broadcast.link}`;
            }

            // Se houver imagem anexa, envia a imagem com legenda ou mensagem + imagem
            if (broadcast.image_url) {
                await fetch('/api/whatsapp/send-image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        to: cleanPhone,
                        image: broadcast.image_url,
                        caption: fullMessage,
                        instance: selectedInstance
                    })
                });
            } else {
                await fetch('/api/whatsapp/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        to: cleanPhone,
                        message: fullMessage,
                        instance: selectedInstance
                    })
                });
            }

            // Atualiza status no Supabase
            const now = new Date().toISOString();
            await supabase
                .from('broadcast_recipients')
                .update({ status: 'sent', sent_at: now })
                .eq('id', recipient.id);

            // Atualiza estado local
            setRecipients(prev => prev.map(r => 
                r.id === recipient.id ? { ...r, status: 'sent', sent_at: now } : r
            ));

        } catch (error: any) {
            console.error('Erro ao enviar mensagem via API:', error);
            toast.error('Falha ao enviar via Evolution API: ' + (error.message || 'Verifique a conexão em Configurações.'));
        } finally {
            setSendingRecipientId(null);
        }
    };

    const handleSendAllViaApiCustom = async (recList: any[], bData: any) => {
        const pending = recList.filter(r => r.status === 'pending');
        if (pending.length === 0) return;

        setIsSendingAll(true);
        stopRequestedRef.current = false;
        setSendingProgress({ current: 0, total: pending.length, activeName: '' });

        for (let i = 0; i < pending.length; i++) {
            if (stopRequestedRef.current) {
                toast.info('Disparo pausado pelo usuário.');
                break;
            }

            const recipient = pending[i];
            const name = recipient.customer?.name || 'Cliente';
            setSendingProgress({ current: i + 1, total: pending.length, activeName: name });

            const phone = recipient.customer?.whatsapp || recipient.customer?.phone;
            if (phone) {
                let cleanPhone = phone.replace(/\D/g, '');
                if (cleanPhone.length >= 10 && !cleanPhone.startsWith('55')) {
                    cleanPhone = `55${cleanPhone}`;
                }

                let fullMessage = bData.message;
                if (bData.link) fullMessage += `\n\n${bData.link}`;

                try {
                    if (bData.image_url) {
                        await fetch('/api/whatsapp/send-image', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                to: cleanPhone,
                                image: bData.image_url,
                                caption: fullMessage,
                                instance: selectedInstance
                            })
                        });
                    } else {
                        await fetch('/api/whatsapp/send', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                to: cleanPhone,
                                message: fullMessage,
                                instance: selectedInstance
                            })
                        });
                    }

                    const now = new Date().toISOString();
                    await supabase
                        .from('broadcast_recipients')
                        .update({ status: 'sent', sent_at: now })
                        .eq('id', recipient.id);

                    setRecipients(prev => prev.map(r => 
                        r.id === recipient.id ? { ...r, status: 'sent', sent_at: now } : r
                    ));
                } catch (err) {
                    console.error(`Erro ao disparar para ${name}:`, err);
                }
            }

            // Pausa de segurança de 1.5s entre disparos
            await new Promise(res => setTimeout(res, 1500));
        }

        setIsSendingAll(false);
        setSendingProgress({ current: 0, total: 0, activeName: '' });
    };

    // Envio em Lote Automático via Evolution API
    const handleSendAllViaApi = async () => {
        const pending = recipients.filter(r => r.status === 'pending');
        if (pending.length === 0) {
            toast.info('Todos os destinatários desta lista já receberam a transmissão!');
            return;
        }

        const ok = await confirm({
            title: 'Disparo em Lote',
            message: `Deseja iniciar o disparo automático para os ${pending.length} clientes pendentes via Evolution API?\n\n(Haverá uma pausa de 1.5s entre cada envio para segurança do WhatsApp).`,
            confirmText: 'Iniciar Disparo',
            cancelText: 'Cancelar',
            variant: 'info'
        });
        if (!ok) return;

        handleSendAllViaApiCustom(recipients, broadcast);
    };

    // Reiniciar status para reenviar
    const handleResetAllStatus = async () => {
        const ok = await confirm({
            title: 'Reiniciar Status',
            message: 'Deseja marcar todos os destinatários novamente como PENDENTES para reenviar a transmissão via API?',
            confirmText: 'Sim, reiniciar',
            cancelText: 'Cancelar',
            variant: 'warning'
        });
        if (!ok) return;

        try {
            const { error } = await supabase
                .from('broadcast_recipients')
                .update({ status: 'pending', sent_at: null })
                .eq('broadcast_id', broadcastId);
            
            if (error) throw error;

            setRecipients(prev => prev.map(r => ({ ...r, status: 'pending', sent_at: null })));
            toast.success('Status dos destinatários reiniciado com sucesso! Agora você pode disparar novamente via API.');
        } catch (err: any) {
            toast.error('Erro ao reiniciar status: ' + err.message);
        }
    };

    const handleStopSending = () => {
        stopRequestedRef.current = true;
    };

    // Envio manual via WhatsApp Web (Fallback)
    const handleSendWhatsAppWeb = async (recipient: any) => {
        const phone = recipient.customer?.whatsapp || recipient.customer?.phone;
        if (!phone) return;

        let cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length <= 11) {
            if (cleanPhone.startsWith('0')) cleanPhone = cleanPhone.substring(1);
            cleanPhone = `55${cleanPhone}`;
        }

        let fullMessage = broadcast.message;
        if (broadcast.link) fullMessage += `\n\n${broadcast.link}`;

        const encodedMessage = encodeURIComponent(fullMessage);
        const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedMessage}`;
        
        window.open(url, '_blank');

        if (recipient.status === 'pending') {
            try {
                const now = new Date().toISOString();
                await supabase
                    .from('broadcast_recipients')
                    .update({ status: 'sent', sent_at: now })
                    .eq('id', recipient.id);
                
                setRecipients(prev => prev.map(r => 
                    r.id === recipient.id ? { ...r, status: 'sent', sent_at: now } : r
                ));
            } catch (error) {
                console.error('Erro ao atualizar status:', error);
            }
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-neutral-400 gap-2">
                <Loader2 className="animate-spin text-neutral-500" size={32} />
                <span className="text-xs font-medium">Carregando detalhes da transmissão...</span>
            </div>
        );
    }

    if (!broadcast) {
        return <div className="p-8 text-center text-red-500 font-bold">Transmissão não encontrada.</div>;
    }

    const sentCount = recipients.filter(r => r.status === 'sent').length;
    const pendingCount = recipients.filter(r => r.status === 'pending').length;

    // Filter recipients by contact name or phone
    const filteredRecipients = recipients.filter(r => {
        if (!recipientSearch.trim()) return true;
        const term = recipientSearch.toLowerCase().trim();
        return (
            r.customer?.name?.toLowerCase().includes(term) ||
            r.customer?.phone?.includes(term) ||
            r.customer?.whatsapp?.includes(term)
        );
    });

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link href="/dashboard/broadcasts" className="text-neutral-500 hover:text-neutral-900 transition-colors p-2 bg-neutral-100 rounded-full hover:bg-neutral-200">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-neutral-900 flex items-center gap-2">
                            <Megaphone className="text-[#25D366]" size={24} />
                            Detalhes da Transmissão
                        </h1>
                        <p className="text-xs text-neutral-500">Envio automático via Evolution API ou manual pelo WhatsApp Web.</p>
                    </div>
                </div>

                {/* Seleção de Instância & Botão de Disparo Geral via API */}
                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-white border border-neutral-200 p-1.5 rounded-xl">
                        <Smartphone size={14} className="text-neutral-500 ml-1" />
                        <select 
                            value={selectedInstance}
                            onChange={(e) => setSelectedInstance(e.target.value as any)}
                            disabled={isSendingAll}
                            className="bg-transparent text-xs font-bold text-neutral-800 outline-none pr-1 cursor-pointer"
                        >
                            <option value="rendacafe_1">Dispositivo 1 (Principal)</option>
                            <option value="rendacafe_2">Dispositivo 2 (Atendimento)</option>
                            <option value="rendacafe_3">Dispositivo 3 (Adicional)</option>
                        </select>
                    </div>

                    {isSendingAll ? (
                        <button
                            onClick={handleStopSending}
                            className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white font-bold text-xs rounded-xl hover:bg-red-700 transition-colors shadow-md animate-pulse"
                        >
                            <Pause size={16} /> Pausar Disparo ({sendingProgress.current}/{sendingProgress.total})
                        </button>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleSendAllViaApi}
                                disabled={pendingCount === 0}
                                className="flex items-center gap-2 px-5 py-2.5 bg-[#25D366] text-white font-bold text-xs rounded-xl hover:bg-[#1ebd5b] transition-colors shadow-md disabled:opacity-50"
                                title="Enviar mensagem via Evolution API para todos os pendentes"
                            >
                                <Zap size={16} /> Disparar Automaticamente via API ({pendingCount})
                            </button>
                            {pendingCount === 0 && recipients.length > 0 && (
                                <button
                                    onClick={handleResetAllStatus}
                                    className="p-2.5 bg-neutral-100 text-neutral-700 hover:bg-neutral-200 rounded-xl transition-colors text-xs font-bold flex items-center gap-1 border border-neutral-200"
                                    title="Marcar todos como pendentes para disparar novamente"
                                >
                                    <RefreshCw size={14} /> Reenviar API
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Barra de Progresso em Tempo Real */}
            {isSendingAll && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-2xl space-y-2 animate-in fade-in duration-200">
                    <div className="flex justify-between items-center text-xs font-bold text-green-900">
                        <span className="flex items-center gap-2">
                            <Loader2 size={16} className="animate-spin text-green-600" />
                            Enviando via API para: <span className="underline">{sendingProgress.activeName}</span>
                        </span>
                        <span>{sendingProgress.current} de {sendingProgress.total}</span>
                    </div>
                    <div className="w-full bg-green-200 rounded-full h-2 overflow-hidden">
                        <div 
                            className="bg-[#25D366] h-full transition-all duration-300"
                            style={{ width: `${(sendingProgress.current / sendingProgress.total) * 100}%` }}
                        />
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Resumo da Transmissão */}
                <div className="md:col-span-1 space-y-4">
                    <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4 border-b border-neutral-100 pb-2">Conteúdo</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-[10px] font-bold text-neutral-400 uppercase mb-0.5">Data de Criação</p>
                                <p className="text-xs font-medium text-neutral-900">{new Date(broadcast.created_at).toLocaleString('pt-BR')}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-neutral-400 uppercase mb-0.5">Mensagem</p>
                                <div className="text-xs text-neutral-700 bg-neutral-50 p-3 rounded-xl border border-neutral-100 whitespace-pre-wrap leading-relaxed">
                                    {broadcast.message}
                                </div>
                            </div>
                            {broadcast.link && (
                                <div>
                                    <p className="text-[10px] font-bold text-neutral-400 uppercase mb-0.5">Link Anexo</p>
                                    <a href={broadcast.link} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline break-all flex items-center gap-1 font-bold">
                                        <ExternalLink size={12} /> {broadcast.link}
                                    </a>
                                </div>
                            )}
                            {broadcast.image_url && (
                                <div>
                                    <p className="text-[10px] font-bold text-neutral-400 uppercase mb-1">Imagem Anexa</p>
                                    <img src={broadcast.image_url} alt="Anexo" className="w-full h-auto rounded-xl border border-neutral-200 object-cover max-h-48" />
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-neutral-900 p-5 rounded-2xl border border-neutral-800 shadow-sm text-white space-y-3">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-800 pb-2">Progresso do Envio</h2>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-neutral-300">Enviados</span>
                            <span className="text-base font-bold text-green-400">{sentCount}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-neutral-300">Pendentes</span>
                            <span className="text-base font-bold text-amber-400">{pendingCount}</span>
                        </div>
                        <div className="pt-2 border-t border-neutral-800">
                            <div className="w-full bg-neutral-800 rounded-full h-2 overflow-hidden">
                                <div className="bg-green-500 h-full transition-all" style={{ width: `${recipients.length > 0 ? (sentCount / recipients.length) * 100 : 0}%` }}></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lista de Destinatários com Pesquisa de Contato */}
                <div className="md:col-span-2">
                    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col h-full min-h-[500px]">
                        <div className="p-4 border-b border-neutral-100 bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-700">Destinatários ({filteredRecipients.length}/{recipients.length})</h2>
                                <span className="text-[11px] text-neutral-500 font-medium">
                                    Disparo via Evolution API ou WhatsApp Web
                                </span>
                            </div>

                            {/* Campo de Pesquisa de Destinatário */}
                            <div className="relative w-full sm:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={14} />
                                <input 
                                    type="text"
                                    placeholder="Pesquisar contato..."
                                    value={recipientSearch}
                                    onChange={(e) => setRecipientSearch(e.target.value)}
                                    className="w-full pl-8 pr-7 py-1.5 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                />
                                {recipientSearch && (
                                    <button 
                                        onClick={() => setRecipientSearch('')}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                                    >
                                        <X size={12} />
                                    </button>
                                )}
                            </div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto">
                            <table className="min-w-full divide-y divide-neutral-200">
                                <thead className="bg-white sticky top-0 z-10 shadow-xs">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Cliente</th>
                                        <th className="px-6 py-3 text-center text-xs font-bold text-neutral-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-bold text-neutral-500 uppercase tracking-wider">Ação</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-neutral-100">
                                    {filteredRecipients.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="px-6 py-8 text-center text-neutral-500 text-xs">
                                                {recipientSearch ? `Nenhum contato encontrado para "${recipientSearch}".` : 'Nenhum destinatário.'}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredRecipients.map(r => {
                                            const isSendingThis = sendingRecipientId === r.id;

                                            return (
                                                <tr key={r.id} className={r.status === 'sent' ? 'bg-green-50/30' : 'hover:bg-neutral-50 transition-colors'}>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <p className="text-sm font-bold text-neutral-900">{r.customer?.name}</p>
                                                        <p className="text-xs text-neutral-400">{r.customer?.whatsapp || r.customer?.phone}</p>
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
                                                        <div className="flex justify-end gap-1.5">
                                                            {/* Enviar via API */}
                                                            <button
                                                                onClick={() => handleSendSingleViaApi(r)}
                                                                disabled={isSendingThis || isSendingAll}
                                                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors shadow-xs
                                                                    ${r.status === 'sent' 
                                                                        ? 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-neutral-200' 
                                                                        : 'bg-[#25D366] text-white hover:bg-[#1ebd5b] shadow-green-600/20'
                                                                    }`}
                                                                title="Enviar individual via Evolution API"
                                                            >
                                                                {isSendingThis ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} />}
                                                                {r.status === 'sent' ? 'Reenviar API' : 'Enviar via API'}
                                                            </button>

                                                            {/* WhatsApp Web (Manual) */}
                                                            <button
                                                                onClick={() => handleSendWhatsAppWeb(r)}
                                                                className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors border border-neutral-200"
                                                                title="Abrir no WhatsApp Web (Manual)"
                                                            >
                                                                <ExternalLink size={14} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
