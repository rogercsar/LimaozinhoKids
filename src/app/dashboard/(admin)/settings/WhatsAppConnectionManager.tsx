'use client';
import { useState, useEffect } from 'react';
import { QrCode, RefreshCw, Power, CheckCircle2, AlertCircle } from 'lucide-react';
import Image from 'next/image';

export default function WhatsAppConnectionManager() {
    const [status, setStatus] = useState<'loading' | 'unpaired' | 'connecting' | 'open' | 'disconnected' | 'error'>('loading');
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/whatsapp/instance?action=status');
            const data = await res.json();
            setStatus(data.state || 'unpaired');
        } catch (error) {
            setStatus('error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleConnect = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/whatsapp/instance?action=connect');
            const data = await res.json();
            
            if (data.base64) {
                setQrCode(data.base64);
                setStatus('unpaired');
            } else if (data.instance?.state === 'open') {
                setStatus('open');
                setQrCode(null);
            } else {
                alert('A Evolution API não retornou um QR Code. Verifique se a instância foi criada corretamente ou se já existe uma conexão ativa.');
                console.error('Dados recebidos:', data);
            }
        } catch (error) {
            alert('Erro ao gerar QR Code.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDisconnect = async () => {
        if (!confirm('Tem certeza que deseja desconectar este número?')) return;
        
        setIsLoading(true);
        try {
            await fetch('/api/whatsapp/instance', { method: 'DELETE' });
            setStatus('unpaired');
            setQrCode(null);
        } catch (error) {
            alert('Erro ao desconectar.');
        } finally {
            setIsLoading(false);
        }
    };

    if (status === 'loading') {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-neutral-50 rounded-xl border border-neutral-100">
                <RefreshCw className="animate-spin text-neutral-400 mb-2" size={24} />
                <p className="text-sm font-medium text-neutral-600">Verificando status da conexão...</p>
            </div>
        );
    }

    if (status === 'open') {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-green-50 rounded-xl border border-green-200">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="text-green-600" size={32} />
                </div>
                <h3 className="text-lg font-bold text-green-900 mb-1">WhatsApp Conectado!</h3>
                <p className="text-sm text-green-700 text-center max-w-md mb-6">
                    Seu sistema está pronto para enviar recibos, cobranças e mensagens para seus clientes de forma automática.
                </p>
                <button 
                    onClick={handleDisconnect}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-6 py-2.5 bg-red-100 text-red-700 font-bold rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50"
                >
                    <Power size={18} />
                    Desconectar Aparelho
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center p-8 bg-neutral-50 rounded-xl border border-neutral-200">
            {qrCode ? (
                <div className="flex flex-col items-center">
                    <h3 className="text-lg font-bold text-neutral-900 mb-2">Escaneie o QR Code</h3>
                    <p className="text-sm text-neutral-500 mb-6 text-center max-w-sm">
                        Abra o WhatsApp no seu celular, vá em Aparelhos Conectados e aponte a câmera para a imagem abaixo.
                    </p>
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-neutral-200 mb-6">
                        <img src={qrCode} alt="WhatsApp QR Code" className="w-64 h-64 object-contain" />
                    </div>
                    <button 
                        onClick={fetchStatus}
                        className="flex items-center gap-2 px-6 py-2 bg-neutral-900 text-white font-bold rounded-lg hover:bg-neutral-800 transition-colors"
                    >
                        <RefreshCw size={16} /> Já escaneei (Atualizar Status)
                    </button>
                </div>
            ) : (
                <div className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-neutral-200 rounded-full flex items-center justify-center mb-4">
                        <AlertCircle className="text-neutral-500" size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-neutral-900 mb-1">Aparelho Desconectado</h3>
                    <p className="text-sm text-neutral-500 max-w-sm mb-6">
                        Conecte um número de WhatsApp para habilitar o envio automático de mensagens do sistema.
                    </p>
                    <button 
                        onClick={handleConnect}
                        disabled={isLoading}
                        className="flex items-center gap-2 px-6 py-3 bg-[#25D366] text-white font-bold rounded-lg hover:bg-[#1ebd5b] shadow-md transition-colors disabled:opacity-50"
                    >
                        {isLoading ? <RefreshCw className="animate-spin" size={20} /> : <QrCode size={20} />}
                        Gerar QR Code de Conexão
                    </button>
                </div>
            )}
        </div>
    );
}
