'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { MessageCircle, Save, RefreshCw, Key, Hash, Phone } from 'lucide-react';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function ZApiSettings({ isEditing }: { isEditing: boolean }) {
    const { toast, alert: showAlert } = useFeedback();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [config, setConfig] = useState({
        zapi_instance_id: '',
        zapi_token: '',
        zapi_client_token: '',
        zapi_recipient: '5565999086582'
    });

    useEffect(() => {
        fetchConfig();
    }, []);

    async function fetchConfig() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('company_themes')
                .select('zapi_instance_id, zapi_token, zapi_client_token, zapi_recipient')
                .eq('id', '00000000-0000-0000-0000-000000000001')
                .single();

            if (error && error.code !== 'PGRST116') throw error;
            if (data) {
                setConfig({
                    zapi_instance_id: data.zapi_instance_id || '',
                    zapi_token: data.zapi_token || '',
                    zapi_client_token: data.zapi_client_token || '',
                    zapi_recipient: data.zapi_recipient || '5565999086582'
                });
            }
        } catch (error) {
            console.error('Erro ao buscar config Z-API:', error);
        } finally {
            setLoading(false);
        }
    }

    const handleSave = async () => {
        try {
            setSaving(true);
            const { error } = await supabase
                .from('company_themes')
                .update({
                    zapi_instance_id: config.zapi_instance_id,
                    zapi_token: config.zapi_token,
                    zapi_client_token: config.zapi_client_token,
                    zapi_recipient: config.zapi_recipient,
                    updated_at: new Date().toISOString()
                })
                .eq('id', '00000000-0000-0000-0000-000000000001');

            if (error) throw error;
            toast.success('Configurações do Z-API salvas com sucesso!');
        } catch (error: any) {
            toast.error('Erro ao salvar: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateSettings = async () => {
        try {
            setSaving(true);
            const webhookUrl = typeof window !== 'undefined' 
                ? `${window.location.origin}/api/whatsapp/webhook` 
                : "https://limaozinhokids.com.br/api/whatsapp/webhook";
            
            const headers: any = { 'Content-Type': 'application/json' };
            if (config.zapi_client_token) {
                headers['Client-Token'] = config.zapi_client_token;
            }

            // 1. Update Webhooks (Use PUT according to Z-API docs)
            const webhookResponse = await fetch(`https://api.z-api.io/instances/${config.zapi_instance_id}/token/${config.zapi_token}/update-webhook-url`, {
                method: 'PUT',
                headers,
                body: JSON.stringify({ value: webhookUrl })
            });

            if (!webhookResponse.ok) {
                const errData = await webhookResponse.json();
                throw new Error(`Erro no Webhook: ${errData.message || 'Falha na comunicação'}`);
            }

            // 2. Update Instance Settings
            const settings = [
                { path: 'update-auto-read', value: true, label: 'Auto-leitura de mensagens' },
                { path: 'update-auto-read-status', value: true, label: 'Auto-leitura de status' },
                { path: 'update-reject-call', value: true, label: 'Rejeitar chamadas' },
                { path: 'update-enqueued', value: false, label: 'Enfileiramento' }
            ];

            for (const s of settings) {
                // Pausa maior (1s) para respeitar o limite de taxa do Z-API
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                try {
                    const resp = await fetch(`https://api.z-api.io/instances/${config.zapi_instance_id}/token/${config.zapi_token}/${s.path}`, {
                        method: 'PUT',
                        headers,
                        body: JSON.stringify({ value: s.value })
                    });

                    if (!resp.ok) {
                        const data = await resp.json();
                        console.warn(`Z-API: Falha em ${s.label}:`, data.message || 'Não suportado no plano');
                    }
                } catch (e) {
                    console.error(`Erro ao configurar ${s.label}:`, e);
                }
            }

            await showAlert({
                title: 'Configuração Concluída',
                message: 'Configuração finalizada! Webhooks e mensagens automáticas estão ativos.\n\n(Nota: A leitura de status pode não estar disponível no seu plano atual, mas o catálogo funcionará normalmente).',
                type: 'info'
            });
        } catch (error: any) {
            toast.error('Erro na configuração: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    const handleTest = async () => {
        try {
            setSaving(true);
            let recipient = config.zapi_recipient.replace(/\D/g, '');
            if (recipient.length >= 10 && !recipient.startsWith('55')) {
                recipient = '55' + recipient;
            }

            const headers: any = {
                'Content-Type': 'application/json'
            };
            if (config.zapi_client_token) {
                headers['Client-Token'] = config.zapi_client_token;
            }

            const response = await fetch(`https://api.z-api.io/instances/${config.zapi_instance_id}/token/${config.zapi_token}/send-text`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    phone: recipient,
                    message: "🚀 Teste de Conexão Limãozinho Kids! Se você recebeu isso, sua integração Z-API está funcionando perfeitamente."
                })
            });

            const data = await response.json();
            if (response.ok) {
                toast.success('Teste enviado com sucesso! Verifique seu WhatsApp.');
            } else {
                console.error('Z-API Error:', data);
                toast.error(`Erro no Z-API: ${data.message || data.error || 'Erro desconhecido (400)'}`);
            }
        } catch (error: any) {
            toast.error('Erro ao testar conexão: ' + error.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-neutral-50 rounded-xl border border-neutral-100">
                <RefreshCw className="animate-spin text-neutral-400 mb-2" size={24} />
                <p className="text-sm font-medium text-neutral-600">Carregando configurações Z-API...</p>
            </div>
        );
    }

    const isConfigured = config.zapi_instance_id && config.zapi_token;

    return (
        <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg">
                            <MessageCircle size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-blue-900 uppercase tracking-tight">Integração Z-API</h3>
                            <p className="text-xs font-bold text-blue-700 uppercase tracking-widest mt-1">Configure o envio automático de mensagens</p>
                        </div>
                    </div>
                    {isConfigured && (
                        <div className="flex items-center gap-2 px-3 py-1 bg-green-500 text-white text-[9px] font-black uppercase rounded-full shadow-sm">
                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                            Configurado
                        </div>
                    )}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-blue-900 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Hash size={12} /> ID da Instância
                        </label>
                        <input 
                            type="text" 
                            disabled={!isEditing}
                            value={config.zapi_instance_id}
                            onChange={(e) => setConfig({...config, zapi_instance_id: e.target.value})}
                            placeholder="Ex: 3F2A3EB..."
                            className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-blue-900 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Key size={12} /> Token da Instância
                        </label>
                        <input 
                            type="password" 
                            disabled={!isEditing}
                            value={config.zapi_token}
                            onChange={(e) => setConfig({...config, zapi_token: e.target.value})}
                            placeholder="Token secreto"
                            className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-blue-900 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Key size={12} /> Client Token (Opcional)
                        </label>
                        <input 
                            type="password" 
                            disabled={!isEditing}
                            value={config.zapi_client_token}
                            onChange={(e) => setConfig({...config, zapi_client_token: e.target.value})}
                            placeholder="Client Token de Segurança"
                            className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-[10px] font-black text-blue-900 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Phone size={12} /> Telefone do Lojista (Destinatário)
                        </label>
                        <input 
                            type="text" 
                            disabled={!isEditing}
                            value={config.zapi_recipient}
                            onChange={(e) => setConfig({...config, zapi_recipient: e.target.value})}
                            placeholder="Ex: 5565999086582"
                            className="w-full p-3 bg-white border border-blue-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                        />
                        <p className="text-[10px] text-blue-600 font-bold uppercase mt-1 ml-1">Número que receberá as notificações de novos pedidos.</p>
                    </div>
                </div>

                {isEditing && (
                    <div className="mt-8 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <button 
                                onClick={handleTest}
                                disabled={saving || !isConfigured}
                                className="flex items-center gap-2 bg-white text-blue-600 border border-blue-200 px-6 py-2.5 rounded-xl hover:bg-blue-50 transition-all active:scale-95 font-black uppercase tracking-widest text-[10px] disabled:opacity-50"
                            >
                                <RefreshCw size={16} />
                                Testar Conexão
                            </button>

                            <button 
                                onClick={handleUpdateSettings}
                                disabled={saving || !isConfigured}
                                className="flex items-center gap-2 bg-blue-100 text-blue-800 border border-blue-200 px-6 py-2.5 rounded-xl hover:bg-blue-200 transition-all active:scale-95 font-black uppercase tracking-widest text-[10px] disabled:opacity-50"
                            >
                                <Key size={16} />
                                Aplicar Webhooks e Automações
                            </button>
                        </div>

                        <button 
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all active:scale-95 font-black uppercase tracking-widest text-[10px] disabled:opacity-50"
                        >
                            {saving ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
                            Salvar Configuração Z-API
                        </button>
                    </div>
                )}
            </div>

            <div className="p-4 bg-neutral-50 border border-neutral-100 rounded-xl">
                <h4 className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                    <RefreshCw size={12} /> Como funciona:
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed">
                    Com o Z-API configurado, o sistema enviará uma cópia de cada pedido realizado no catálogo diretamente para o WhatsApp do lojista em tempo real, servindo como uma notificação de backup e agilizando o atendimento.
                </p>
            </div>
        </div>
    );
}
