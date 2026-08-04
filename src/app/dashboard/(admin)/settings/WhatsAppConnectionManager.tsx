'use client';
import { useState, useEffect } from 'react';
import { QrCode, RefreshCw, Power, CheckCircle2, AlertCircle, Server, Key, Check, Smartphone, Edit3 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface DeviceSlot {
    id: string; // 'rendacafe_1', 'rendacafe_2', 'rendacafe_3'
    defaultTitle: string;
}

const DEVICE_SLOTS: DeviceSlot[] = [
    { id: 'rendacafe_1', defaultTitle: 'Instância 1 (Principal)' },
    { id: 'rendacafe_2', defaultTitle: 'Instância 2 (Atendimento)' },
    { id: 'rendacafe_3', defaultTitle: 'Instância 3 (Vendas/Suporte)' }
];

export default function WhatsAppConnectionManager({ isEditing = true }: { isEditing?: boolean }) {
    const [apiUrl, setApiUrl] = useState('https://apiwhats.kodeisistemas.com.br');
    const [apiKey, setApiKey] = useState('PYMFhnH0raWYgGuvcBP80FSU8vbtBGh8KaJNG5JAGlVbZ92');

    // Instance custom names (e.g. "Atendimento 1", "Vendas Loja")
    const [instanceNames, setInstanceNames] = useState<Record<string, string>>({
        rendacafe_1: '',
        rendacafe_2: '',
        rendacafe_3: ''
    });
    const [savedNameSuccess, setSavedNameSuccess] = useState<Record<string, boolean>>({});

    // Connected owner numbers & profile names (detected automatically from WhatsApp)
    const [connectedOwners, setConnectedOwners] = useState<Record<string, string>>({});

    // Connection statuses per slot
    const [statuses, setStatuses] = useState<Record<string, 'loading' | 'unpaired' | 'connecting' | 'open' | 'disconnected' | 'error'>>({
        rendacafe_1: 'loading',
        rendacafe_2: 'loading',
        rendacafe_3: 'loading'
    });
    const [qrCodes, setQrCodes] = useState<Record<string, string | null>>({});
    const [loadingSlots, setLoadingSlots] = useState<Record<string, boolean>>({});

    useEffect(() => {
        // Load saved custom instance names from localStorage
        const savedNames = localStorage.getItem('rendacafe_instance_names');
        if (savedNames) {
            try { setInstanceNames(JSON.parse(savedNames)); } catch (e) {}
        }

        fetchAllStatuses();
    }, []);

    const handleSaveInstanceName = (slotId: string, name: string) => {
        const updated = { ...instanceNames, [slotId]: name };
        setInstanceNames(updated);
        localStorage.setItem('rendacafe_instance_names', JSON.stringify(updated));

        setSavedNameSuccess(prev => ({ ...prev, [slotId]: true }));
        setTimeout(() => {
            setSavedNameSuccess(prev => ({ ...prev, [slotId]: false }));
        }, 2500);
    };

    const fetchStatusForSlot = async (slotId: string) => {
        setLoadingSlots(prev => ({ ...prev, [slotId]: true }));
        try {
            const res = await fetch(`/api/whatsapp/instance?action=status&instance=${slotId}`);
            const data = await res.json();
            setStatuses(prev => ({ ...prev, [slotId]: data.state || 'unpaired' }));

            if (data.ownerJid) {
                const rawNumber = data.ownerJid.split('@')[0].split(':')[0];
                setConnectedOwners(prev => ({ ...prev, [slotId]: rawNumber }));
                
                // If slot 1 connected, save recipient to database for system notifications
                if (slotId === 'rendacafe_1' && rawNumber) {
                    supabase
                        .from('company_themes')
                        .update({ zapi_recipient: rawNumber })
                        .eq('id', '00000000-0000-0000-0000-000000000001')
                        .then(() => {});
                }
            }
        } catch (error) {
            setStatuses(prev => ({ ...prev, [slotId]: 'disconnected' }));
        } finally {
            setLoadingSlots(prev => ({ ...prev, [slotId]: false }));
        }
    };

    const fetchAllStatuses = async () => {
        DEVICE_SLOTS.forEach(slot => fetchStatusForSlot(slot.id));
    };

    const handleConnectSlot = async (slotId: string) => {
        setLoadingSlots(prev => ({ ...prev, [slotId]: true }));
        try {
            const res = await fetch(`/api/whatsapp/instance?action=connect&instance=${slotId}`);
            const data = await res.json();

            if (data.base64) {
                setQrCodes(prev => ({ ...prev, [slotId]: data.base64 }));
                setStatuses(prev => ({ ...prev, [slotId]: 'unpaired' }));
            } else if (data.instance?.state === 'open') {
                setStatuses(prev => ({ ...prev, [slotId]: 'open' }));
                setQrCodes(prev => ({ ...prev, [slotId]: null }));
                fetchStatusForSlot(slotId);
            } else {
                alert('Não foi possível gerar o QR Code. Tente novamente em instantes.');
            }
        } catch (error) {
            alert('Erro ao conectar dispositivo.');
        } finally {
            setLoadingSlots(prev => ({ ...prev, [slotId]: false }));
        }
    };

    const handleDisconnectSlot = async (slotId: string) => {
        if (!confirm('Tem certeza que deseja desconectar este dispositivo?')) return;

        setLoadingSlots(prev => ({ ...prev, [slotId]: true }));
        try {
            await fetch(`/api/whatsapp/instance?instance=${slotId}`, { method: 'DELETE' });
            setStatuses(prev => ({ ...prev, [slotId]: 'unpaired' }));
            setQrCodes(prev => ({ ...prev, [slotId]: null }));
            setConnectedOwners(prev => ({ ...prev, [slotId]: '' }));
        } catch (error) {
            alert('Erro ao desconectar.');
        } finally {
            setLoadingSlots(prev => ({ ...prev, [slotId]: false }));
        }
    };

    return (
        <div className="space-y-8">
            {/* Servidor Evolution API */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                    <div className="p-2.5 bg-[#25D366]/15 text-[#25D366] rounded-xl">
                        <Server size={22} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-neutral-900">Evolution API (Servidor Privado)</h2>
                        <p className="text-xs text-neutral-500">Servidor configurado para pareamento por QR Code de até 3 instâncias de WhatsApp.</p>
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                            <Server size={12} /> Servidor da API
                        </label>
                        <input 
                            type="text" 
                            value={apiUrl}
                            disabled
                            className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-mono text-neutral-700 outline-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-neutral-500 uppercase tracking-widest flex items-center gap-1.5 ml-1">
                            <Key size={12} /> Chave da API (API Key)
                        </label>
                        <input 
                            type="password" 
                            value={apiKey}
                            disabled
                            className="w-full p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-mono text-neutral-700 outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* Gerenciamento das 3 Instâncias via QR Code */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-neutral-200">
                    <div>
                        <h3 className="text-base font-bold text-neutral-900">Instâncias e Conexões WhatsApp (Até 3 Aparelhos)</h3>
                        <p className="text-xs text-neutral-500">Basta clicar em "Gerar QR Code" para conectar qualquer número de WhatsApp diretamente com a câmera do celular.</p>
                    </div>
                    <button 
                        onClick={fetchAllStatuses}
                        className="p-2.5 text-neutral-600 hover:text-neutral-900 bg-white border border-neutral-200 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-neutral-50 transition-colors shrink-0"
                    >
                        <RefreshCw size={14} /> Atualizar Conexões
                    </button>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {DEVICE_SLOTS.map((slot) => {
                        const status = statuses[slot.id] || 'loading';
                        const qr = qrCodes[slot.id];
                        const isLoading = loadingSlots[slot.id];
                        const name = instanceNames[slot.id] || '';
                        const connectedPhone = connectedOwners[slot.id] || '';
                        const isSaved = savedNameSuccess[slot.id];

                        return (
                            <div key={slot.id} className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm flex flex-col justify-between space-y-4">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                                        <div className="flex items-center gap-2">
                                            <Smartphone size={18} className="text-neutral-700" />
                                            <h4 className="font-bold text-neutral-900 text-sm">
                                                {name || slot.defaultTitle}
                                            </h4>
                                        </div>
                                        {status === 'open' ? (
                                            <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-extrabold uppercase flex items-center gap-1">
                                                <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-pulse" /> Conectado
                                            </span>
                                        ) : status === 'loading' ? (
                                            <span className="px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500 text-[10px] font-bold">
                                                Checando...
                                            </span>
                                        ) : (
                                            <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold uppercase">
                                                Desconectado
                                            </span>
                                        )}
                                    </div>

                                    {/* Nome/Identificador da Instância */}
                                    <div className="space-y-2 bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                                        <label className="text-[10px] font-bold text-neutral-600 uppercase flex items-center gap-1">
                                            <Edit3 size={11} /> Nome da Instância / Identificador
                                        </label>
                                        <div className="flex gap-1.5">
                                            <input 
                                                type="text" 
                                                placeholder={slot.defaultTitle}
                                                value={name}
                                                onChange={(e) => setInstanceNames(prev => ({ ...prev, [slot.id]: e.target.value }))}
                                                onBlur={(e) => handleSaveInstanceName(slot.id, e.target.value)}
                                                className="flex-1 p-2 bg-white border border-neutral-200 rounded-lg text-xs font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                            />
                                            <button
                                                onClick={() => handleSaveInstanceName(slot.id, name)}
                                                className="px-3 bg-neutral-900 text-white font-bold text-xs rounded-lg hover:bg-neutral-800 transition-colors flex items-center justify-center shrink-0"
                                                title="Salvar Nome"
                                            >
                                                {isSaved ? <Check size={14} className="text-green-400" /> : 'Salvar'}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Exibição de QR Code ou Status de Conexão */}
                                <div className="space-y-3 pt-2 border-t border-neutral-100">
                                    {qr ? (
                                        <div className="flex flex-col items-center p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                                            <p className="text-[11px] font-bold text-neutral-700 mb-2 text-center">
                                                Abra o WhatsApp &gt; Aparelhos Conectados e escaneie:
                                            </p>
                                            <img src={qr} alt="QR Code" className="w-44 h-44 object-contain mb-3 bg-white p-2 rounded-xl border border-neutral-200" />
                                            <button 
                                                onClick={() => fetchStatusForSlot(slot.id)}
                                                className="w-full py-1.5 text-xs bg-neutral-900 text-white rounded-lg font-bold flex items-center justify-center gap-1.5"
                                            >
                                                <RefreshCw size={12} /> Já escaneei (Atualizar Status)
                                            </button>
                                        </div>
                                    ) : status === 'open' ? (
                                        <div className="p-4 bg-green-50 rounded-xl border border-green-200 text-center space-y-3">
                                            <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                                                <CheckCircle2 size={24} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-green-900">Dispositivo Conectado!</p>
                                                {connectedPhone && (
                                                    <p className="text-[11px] font-semibold text-green-700 mt-1">
                                                        Número detectado: +{connectedPhone}
                                                    </p>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => handleDisconnectSlot(slot.id)}
                                                disabled={isLoading}
                                                className="w-full py-2 bg-red-100 text-red-700 font-bold text-xs rounded-lg hover:bg-red-200 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                                            >
                                                <Power size={14} /> Desconectar Instância
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 text-center space-y-3">
                                            <div className="w-10 h-10 bg-neutral-200 text-neutral-500 rounded-full flex items-center justify-center mx-auto">
                                                <AlertCircle size={22} />
                                            </div>
                                            <p className="text-xs text-neutral-500 font-medium">Nenhum WhatsApp emparelhado nesta instância.</p>
                                            <button
                                                onClick={() => handleConnectSlot(slot.id)}
                                                disabled={isLoading}
                                                className="w-full py-2.5 bg-[#25D366] text-white font-bold text-xs rounded-xl hover:bg-[#1ebd5b] transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                                            >
                                                {isLoading ? <RefreshCw className="animate-spin" size={16} /> : <QrCode size={16} />}
                                                Gerar QR Code de Conexão
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
