'use client';
import { useState, useEffect } from 'react';
import { QrCode, RefreshCw, Power, CheckCircle2, AlertCircle, Server, Key, Check, Smartphone, Edit3, Plus, Trash2, Shield, X, Info } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useFeedback } from '@/components/ui/FeedbackModal';

interface SlotDefinition {
    id: string; // 'rendacafe_1', 'rendacafe_2', 'rendacafe_3'
    defaultTitle: string;
}

const AVAILABLE_SLOTS: SlotDefinition[] = [
    { id: 'rendacafe_1', defaultTitle: 'Instância 1 (Principal)' },
    { id: 'rendacafe_2', defaultTitle: 'Instância 2 (Atendimento)' },
    { id: 'rendacafe_3', defaultTitle: 'Instância 3 (Vendas / Suporte)' }
];

export default function WhatsAppConnectionManager({ isEditing = true }: { isEditing?: boolean }) {
    const { showSuccess, showError, showWarning, showConfirm } = useFeedback();
    const [apiUrl, setApiUrl] = useState('https://apiwhats.kodeisistemas.com.br');
    const [apiKey, setApiKey] = useState('PYMFhnH0raWYgGuvcBP80FSU8vbtBGh8KaJNG5JAGlVbZ92');

    // List of active instance IDs created by user (e.g. ['rendacafe_1'])
    const [activeSlotIds, setActiveSlotIds] = useState<string[]>(['rendacafe_1']);

    // Custom instance names
    const [instanceNames, setInstanceNames] = useState<Record<string, string>>({
        rendacafe_1: 'Instância Principal',
        rendacafe_2: 'Instância Atendimento',
        rendacafe_3: 'Instância Vendas'
    });
    const [savedNameSuccess, setSavedNameSuccess] = useState<Record<string, boolean>>({});

    // Connected owner phone numbers
    const [connectedOwners, setConnectedOwners] = useState<Record<string, string>>({});

    // Connection statuses per slot
    const [statuses, setStatuses] = useState<Record<string, 'loading' | 'unpaired' | 'connecting' | 'open' | 'disconnected' | 'error'>>({
        rendacafe_1: 'loading',
        rendacafe_2: 'loading',
        rendacafe_3: 'loading'
    });
    const [qrCodes, setQrCodes] = useState<Record<string, string | null>>({});
    const [loadingSlots, setLoadingSlots] = useState<Record<string, boolean>>({});

    // Modal state for creating a new instance
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [newInstanceName, setNewInstanceName] = useState('');
    const [createError, setCreateError] = useState<string | null>(null);

    useEffect(() => {
        // Load active instance slots from localStorage
        const savedActive = localStorage.getItem('rendacafe_active_slots');
        if (savedActive) {
            try {
                const parsed = JSON.parse(savedActive);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    setActiveSlotIds(parsed);
                }
            } catch (e) {}
        }

        // Load saved custom instance names
        const savedNames = localStorage.getItem('rendacafe_instance_names');
        if (savedNames) {
            try { setInstanceNames(JSON.parse(savedNames)); } catch (e) {}
        }

        fetchAllStatuses();
    }, []);

    const saveActiveSlots = (slots: string[]) => {
        setActiveSlotIds(slots);
        localStorage.setItem('rendacafe_active_slots', JSON.stringify(slots));
    };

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
                
                // Save primary recipient if slot 1 connected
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
        AVAILABLE_SLOTS.forEach(slot => fetchStatusForSlot(slot.id));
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
                showWarning('Não foi possível gerar o QR Code. Tente novamente em instantes.', 'Aviso');
            }
        } catch (error) {
            showError('Erro ao conectar dispositivo. Verifique as configurações do servidor.', 'Erro de Conexão');
        } finally {
            setLoadingSlots(prev => ({ ...prev, [slotId]: false }));
        }
    };

    const handleDisconnectSlot = async (slotId: string) => {
        showConfirm('Tem certeza que deseja desconectar esta instância do WhatsApp?', async () => {
            setLoadingSlots(prev => ({ ...prev, [slotId]: true }));
            try {
                await fetch(`/api/whatsapp/instance?instance=${slotId}`, { method: 'DELETE' });
                setStatuses(prev => ({ ...prev, [slotId]: 'unpaired' }));
                setQrCodes(prev => ({ ...prev, [slotId]: null }));
                setConnectedOwners(prev => ({ ...prev, [slotId]: '' }));
                showSuccess('Instância desconectada com sucesso!', 'Desconectado');
            } catch (error) {
                showError('Erro ao desconectar instância.', 'Erro');
            } finally {
                setLoadingSlots(prev => ({ ...prev, [slotId]: false }));
            }
        }, 'Desconectar WhatsApp');
    };

    const handleRemoveInstance = (slotId: string) => {
        if (activeSlotIds.length <= 1) {
            showWarning('Você deve manter ao menos 1 instância no sistema.', 'Atenção');
            return;
        }

        showConfirm('Deseja remover esta instância da sua lista de conexões do sistema?', () => {
            handleDisconnectSlot(slotId);
            const updated = activeSlotIds.filter(id => id !== slotId);
            saveActiveSlots(updated);
        }, 'Remover Instância');
    };

    // Prompt create new instance modal
    const handleOpenCreateModal = () => {
        if (activeSlotIds.length >= 3) {
            showWarning('O limite máximo de 3 instâncias simultâneas no sistema já foi atingido. Desconecte ou remova uma das instâncias para criar uma nova.', 'Limite Atingido');
            return;
        }
        setNewInstanceName('');
        setCreateError(null);
        setIsCreateModalOpen(true);
    };

    const handleConfirmCreateInstance = () => {
        if (activeSlotIds.length >= 3) {
            setCreateError('Limite de 3 instâncias simultâneas atingido.');
            return;
        }

        // Find next unused slot ID
        const nextSlot = AVAILABLE_SLOTS.find(s => !activeSlotIds.includes(s.id));
        if (!nextSlot) {
            setCreateError('Nenhuma vaga de instância disponível.');
            return;
        }

        const customName = newInstanceName.trim() || nextSlot.defaultTitle;
        const updatedSlots = [...activeSlotIds, nextSlot.id];
        saveActiveSlots(updatedSlots);

        handleSaveInstanceName(nextSlot.id, customName);
        setIsCreateModalOpen(false);

        // Auto trigger connection/QR code for newly created instance
        handleConnectSlot(nextSlot.id);
    };

    return (
        <div className="space-y-8">
            {/* Servidor Evolution API */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-neutral-100">
                    <div className="p-2.5 bg-[#25D366]/15 text-[#25D366] rounded-xl">
                        <Server size={22} />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-neutral-900">Evolution API (Servidor Privado)</h2>
                        <p className="text-xs text-neutral-500">Servidor configurado para pareamento de até 3 instâncias simultâneas de WhatsApp no sistema.</p>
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

            {/* Cabeçalho de Gerenciamento & Botão Criar Instância */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-neutral-900">Instâncias de WhatsApp Conectadas</h3>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${
                                activeSlotIds.length >= 3 
                                    ? 'bg-amber-100 text-amber-800 border-amber-200' 
                                    : 'bg-green-100 text-green-800 border-green-200'
                            }`}>
                                {activeSlotIds.length} / 3 ativas
                            </span>
                        </div>
                        <p className="text-xs text-neutral-500 mt-1">
                            Crie e gerencie as instâncias de WhatsApp da empresa (máximo de 3 instâncias ativas simultaneamente).
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button 
                            onClick={fetchAllStatuses}
                            className="p-2.5 text-neutral-600 hover:text-neutral-900 bg-white border border-neutral-200 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-neutral-50 transition-colors"
                        >
                            <RefreshCw size={14} /> Atualizar Status
                        </button>

                        <button 
                            onClick={handleOpenCreateModal}
                            disabled={activeSlotIds.length >= 3}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-xs ${
                                activeSlotIds.length >= 3
                                    ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed border border-neutral-300'
                                    : 'bg-[#25D366] text-white hover:bg-[#1ebd5b] cursor-pointer'
                            }`}
                        >
                            <Plus size={16} /> Criar Nova Instância
                        </button>
                    </div>
                </div>

                {/* Banner Alerta de Limite */}
                {activeSlotIds.length >= 3 && (
                    <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-900 text-xs font-semibold">
                        <Info size={18} className="text-amber-600 shrink-0" />
                        <span>O limite máximo de 3 instâncias simultâneas do WhatsApp foi atingido. Para criar uma nova, desconecte ou exclua uma das existentes.</span>
                    </div>
                )}

                {/* Grid de Instâncias Ativas */}
                <div className="grid md:grid-cols-3 gap-6">
                    {activeSlotIds.map((slotId) => {
                        const slotDef = AVAILABLE_SLOTS.find(s => s.id === slotId) || { id: slotId, defaultTitle: 'Instância WhatsApp' };
                        const status = statuses[slotId] || 'loading';
                        const qr = qrCodes[slotId];
                        const isLoading = loadingSlots[slotId];
                        const name = instanceNames[slotId] || slotDef.defaultTitle;
                        const connectedPhone = connectedOwners[slotId] || '';
                        const isSaved = savedNameSuccess[slotId];

                        return (
                            <div key={slotId} className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs flex flex-col justify-between space-y-4">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                                        <div className="flex items-center gap-2">
                                            <Smartphone size={20} className="text-neutral-800" />
                                            <h4 className="font-extrabold text-neutral-900 text-sm">
                                                {name}
                                            </h4>
                                        </div>
                                        {status === 'open' ? (
                                            <span className="px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-extrabold uppercase flex items-center gap-1">
                                                <div className="w-1.5 h-1.5 bg-green-600 rounded-full animate-pulse" /> Conectado
                                            </span>
                                        ) : status === 'loading' ? (
                                            <span className="px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-500 text-[10px] font-bold">
                                                Checando...
                                            </span>
                                        ) : (
                                            <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold uppercase">
                                                Desconectado
                                            </span>
                                        )}
                                    </div>

                                    {/* Nome da Instância */}
                                    <div className="space-y-2 bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                                        <label className="text-[10px] font-bold text-neutral-600 uppercase flex items-center gap-1">
                                            <Edit3 size={11} /> Nome / Identificador da Instância
                                        </label>
                                        <div className="flex gap-1.5">
                                            <input 
                                                type="text" 
                                                placeholder={slotDef.defaultTitle}
                                                value={name}
                                                onChange={(e) => setInstanceNames(prev => ({ ...prev, [slotId]: e.target.value }))}
                                                onBlur={(e) => handleSaveInstanceName(slotId, e.target.value)}
                                                className="flex-1 p-2 bg-white border border-neutral-200 rounded-lg text-xs font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                            />
                                            <button
                                                onClick={() => handleSaveInstanceName(slotId, name)}
                                                className="px-3 bg-neutral-900 text-white font-bold text-xs rounded-lg hover:bg-neutral-800 transition-colors flex items-center justify-center shrink-0"
                                                title="Salvar Nome"
                                            >
                                                {isSaved ? <Check size={14} className="text-green-400" /> : 'Salvar'}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* QR Code ou Ações */}
                                <div className="space-y-3 pt-2 border-t border-neutral-100">
                                    {qr ? (
                                        <div className="flex flex-col items-center p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                                            <p className="text-[11px] font-bold text-neutral-700 mb-2 text-center">
                                                Abra o WhatsApp no celular &gt; Aparelhos Conectados:
                                            </p>
                                            <img src={qr} alt="QR Code" className="w-44 h-44 object-contain mb-3 bg-white p-2 rounded-xl border border-neutral-200" />
                                            <button 
                                                onClick={() => fetchStatusForSlot(slotId)}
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
                                                        Número: +{connectedPhone}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleDisconnectSlot(slotId)}
                                                    disabled={isLoading}
                                                    className="flex-1 py-2 bg-red-100 text-red-700 font-bold text-xs rounded-lg hover:bg-red-200 transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
                                                >
                                                    <Power size={13} /> Desconectar
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 text-center space-y-3">
                                            <div className="w-10 h-10 bg-neutral-200 text-neutral-500 rounded-full flex items-center justify-center mx-auto">
                                                <AlertCircle size={22} />
                                            </div>
                                            <p className="text-xs text-neutral-500 font-medium">Instância pronta para emparelhamento.</p>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleConnectSlot(slotId)}
                                                    disabled={isLoading}
                                                    className="flex-1 py-2.5 bg-[#25D366] text-white font-bold text-xs rounded-xl hover:bg-[#1ebd5b] transition-colors flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50"
                                                >
                                                    {isLoading ? <RefreshCw className="animate-spin" size={15} /> : <QrCode size={15} />}
                                                    Gerar QR Code
                                                </button>
                                                {activeSlotIds.length > 1 && (
                                                    <button
                                                        onClick={() => handleRemoveInstance(slotId)}
                                                        className="p-2.5 bg-neutral-200 hover:bg-red-100 text-neutral-600 hover:text-red-700 rounded-xl transition-colors"
                                                        title="Remover Instância"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Modal para Criar Nova Instância */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                            <div className="flex items-center gap-2">
                                <Smartphone size={20} className="text-[#25D366]" />
                                <h3 className="font-bold text-lg text-neutral-900">Criar Nova Instância do WhatsApp</h3>
                            </div>
                            <button onClick={() => setIsCreateModalOpen(false)} className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-500">
                                <X size={18} />
                            </button>
                        </div>

                        {createError && (
                            <div className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-200">
                                {createError}
                            </div>
                        )}

                        <div className="space-y-3">
                            <label className="block text-xs font-bold text-neutral-700">
                                Nome / Descrição da Instância
                            </label>
                            <input
                                type="text"
                                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                placeholder="Ex: WhatsApp Atendimento, WhatsApp Vendas 2"
                                value={newInstanceName}
                                onChange={e => setNewInstanceName(e.target.value)}
                                autoFocus
                            />
                            <p className="text-[11px] text-neutral-500">
                                Instância ativa: vaga {activeSlotIds.length + 1} de 3 permitidas.
                            </p>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-neutral-100">
                            <button
                                onClick={() => setIsCreateModalOpen(false)}
                                className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl text-xs font-bold hover:bg-neutral-200"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleConfirmCreateInstance}
                                className="px-5 py-2 bg-[#25D366] text-white rounded-xl text-xs font-bold hover:bg-[#1ebd5b] transition-colors flex items-center gap-1.5 shadow-xs"
                            >
                                <Plus size={16} /> Criar e Gerar QR Code
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
