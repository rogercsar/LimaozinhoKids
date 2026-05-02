'use client';
import { useState, useEffect, useRef } from 'react';
import { Search, Send, User, MessageSquare, RefreshCw, Loader2, Phone } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

interface Chat {
    id: string;
    remoteJid: string;
    pushName?: string;
    unreadCount: number;
    message?: string;
}

interface Message {
    id: string;
    fromMe: boolean;
    pushName?: string;
    message?: any;
    messageTimestamp: number;
    content?: string;
}

import { Suspense } from 'react';

function ChatContent() {
    const [chats, setChats] = useState<Chat[]>([]);
    const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [newMessage, setNewMessage] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const searchParams = useSearchParams();
    const targetNumber = searchParams.get('number');
    const targetName = searchParams.get('name');
    const hasProcessedUrl = useRef(false);
    const [virtualChats, setVirtualChats] = useState<Chat[]>([]);

    // Carregar chats virtuais salvos ao iniciar
    useEffect(() => {
        const saved = localStorage.getItem('rendacafe_virtual_chats');
        if (saved) {
            try {
                setVirtualChats(JSON.parse(saved));
            } catch (e) {
                console.error('Erro ao carregar chats salvos');
            }
        }
        fetchChats();
    }, []);

    // Salvar chats virtuais sempre que a lista mudar
    useEffect(() => {
        if (virtualChats.length > 0) {
            localStorage.setItem('rendacafe_virtual_chats', JSON.stringify(virtualChats));
        }
    }, [virtualChats]);

    // Efeito para selecionar o chat via URL apenas uma vez ou quando a URL mudar
    useEffect(() => {
        if (targetNumber && !hasProcessedUrl.current && !loading) {
            let cleanTarget = targetNumber.replace(/\D/g, '');
            if (cleanTarget.length >= 10 && !cleanTarget.startsWith('55')) {
                cleanTarget = '55' + cleanTarget;
            }

            const existingChat = chats.find(c => c.remoteJid.includes(cleanTarget));
            const existingVirtual = virtualChats.find(c => c.remoteJid.includes(cleanTarget));
            
            if (existingChat) {
                // Se o chat já existe mas não tem nome (ou tem nome genérico), e temos um nome da URL, atualiza
                if (targetName && (!existingChat.pushName || existingChat.pushName.includes('('))) {
                    existingChat.pushName = targetName;
                }
                setSelectedChat(existingChat);
                hasProcessedUrl.current = true;
            } else if (existingVirtual) {
                if (targetName) existingVirtual.pushName = targetName;
                setSelectedChat(existingVirtual);
                hasProcessedUrl.current = true;
            } else {
                const virtualChat = {
                    id: cleanTarget,
                    remoteJid: `${cleanTarget}@s.whatsapp.net`,
                    pushName: targetName || `Contato (${cleanTarget})`,
                    unreadCount: 0
                };
                setSelectedChat(virtualChat);
                setVirtualChats(prev => [virtualChat, ...prev]);
                hasProcessedUrl.current = true;
            }
        }
    }, [targetNumber, targetName, chats, virtualChats, loading]);

    // Resetar o controle quando o número da URL mudar
    useEffect(() => {
        hasProcessedUrl.current = false;
    }, [targetNumber]);

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat.remoteJid);
        }
    }, [selectedChat]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchChats = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/whatsapp/chats');
            const data = await res.json();
            setChats(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Erro ao buscar chats:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async (remoteJid: string) => {
        setLoadingMessages(true);
        try {
            const number = remoteJid.split('@')[0];
            const res = await fetch(`/api/whatsapp/messages?number=${number}`);
            const data = await res.json();
            
            // Mapeia mensagens da Evolution para formato legível
            const mappedMessages = data.map((m: any) => ({
                id: m.key.id,
                fromMe: m.key.fromMe,
                pushName: m.pushName,
                messageTimestamp: m.messageTimestamp,
                content: m.message?.conversation || 
                         m.message?.extendedTextMessage?.text || 
                         m.message?.imageMessage?.caption ||
                         '[Mídia/Arquivo]'
            }));
            
            setMessages(mappedMessages);
        } catch (error) {
            console.error('Erro ao buscar mensagens:', error);
        } finally {
            setLoadingMessages(false);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedChat) return;

        const chatJid = selectedChat.remoteJid;
        const msgText = newMessage;
        setNewMessage('');

        // Otimismo: adiciona mensagem na tela antes da API confirmar
        const tempMsg: Message = {
            id: Date.now().toString(),
            fromMe: true,
            messageTimestamp: Math.floor(Date.now() / 1000),
            content: msgText
        };
        setMessages(prev => [...prev, tempMsg]);

        try {
            await fetch('/api/whatsapp/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: chatJid.split('@')[0],
                    message: msgText
                })
            });
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error);
        }
    };

    // Combina chats reais com virtuais, removendo duplicatas
    const allChats = [...chats];
    virtualChats.forEach(vc => {
        if (!allChats.find(c => c.remoteJid === vc.remoteJid)) {
            allChats.unshift(vc);
        }
    });

    const filteredChats = allChats.filter(c => 
        (c.pushName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.remoteJid.includes(searchTerm)
    );

    return (
        <div className="flex h-[calc(100vh-140px)] bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
            {/* Sidebar: Chats */}
            <div className="w-80 border-r border-neutral-200 flex flex-col bg-neutral-50/50">
                <div className="p-4 border-b border-neutral-200 bg-white">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="text-xl font-bold text-neutral-900">WhatsApp</h1>
                        <button 
                            onClick={fetchChats}
                            className="p-2 hover:bg-neutral-100 rounded-full transition-colors text-neutral-500"
                            title="Atualizar conversas"
                        >
                            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        </button>
                    </div>
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-neutral-400" size={18} />
                        <input
                            type="text"
                            placeholder="Buscar conversa..."
                            className="w-full pl-10 pr-4 py-2 bg-neutral-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-neutral-900 transition-all outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-40 gap-2">
                            <Loader2 className="animate-spin text-neutral-300" size={30} />
                            <span className="text-xs text-neutral-400">Carregando chats...</span>
                        </div>
                    ) : filteredChats.length === 0 ? (
                        <div className="p-8 text-center text-neutral-400 text-sm">
                            Nenhuma conversa encontrada.
                        </div>
                    ) : (
                        filteredChats.map((chat) => (
                            <button
                                key={chat.remoteJid}
                                onClick={() => setSelectedChat(chat)}
                                className={`w-full p-4 flex items-center gap-3 border-b border-neutral-100 transition-colors hover:bg-white ${selectedChat?.remoteJid === chat.remoteJid ? 'bg-white border-l-4 border-l-neutral-900' : ''}`}
                            >
                                <div className="w-12 h-12 bg-neutral-200 rounded-full flex items-center justify-center text-neutral-500 shrink-0">
                                    <User size={24} />
                                </div>
                                <div className="flex-1 text-left overflow-hidden">
                                    <div className="flex justify-between items-center mb-0.5">
                                        <span className="font-bold text-neutral-900 truncate">{chat.pushName || chat.remoteJid.split('@')[0]}</span>
                                    </div>
                                    <p className="text-xs text-neutral-500 truncate">
                                        {chat.remoteJid.split('@')[0]}
                                    </p>
                                </div>
                                {chat.unreadCount > 0 && (
                                    <span className="bg-neutral-900 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                        {chat.unreadCount}
                                    </span>
                                )}
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Main Area: Conversation */}
            <div className="flex-1 flex flex-col bg-white">
                {selectedChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-neutral-200 flex items-center justify-between bg-white z-10 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-400">
                                    <User size={20} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-neutral-900 leading-none">{selectedChat.pushName || 'Contato'}</h3>
                                    <span className="text-xs text-neutral-400">{selectedChat.remoteJid.split('@')[0]}</span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => fetchMessages(selectedChat.remoteJid)}
                                    className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-lg transition-colors"
                                    title="Sincronizar mensagens"
                                >
                                    <RefreshCw size={20} className={loadingMessages ? 'animate-spin' : ''} />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-6 bg-neutral-50/30 space-y-4">
                            {loadingMessages && messages.length === 0 ? (
                                <div className="flex items-center justify-center h-full">
                                    <Loader2 className="animate-spin text-neutral-300" size={40} />
                                </div>
                            ) : (
                                messages.map((msg) => (
                                    <div 
                                        key={msg.id} 
                                        className={`flex ${msg.fromMe ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div 
                                            className={`max-w-[70%] p-3 rounded-2xl text-sm shadow-sm ${
                                                msg.fromMe 
                                                ? 'bg-neutral-900 text-white rounded-tr-none' 
                                                : 'bg-white border border-neutral-200 text-neutral-800 rounded-tl-none'
                                            }`}
                                        >
                                            <p className="whitespace-pre-wrap">{msg.content}</p>
                                            <div className={`text-[10px] mt-1 text-right ${msg.fromMe ? 'text-neutral-400' : 'text-neutral-400'}`}>
                                                {new Date(msg.messageTimestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSendMessage} className="p-4 border-t border-neutral-200 bg-white">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Digite sua mensagem..."
                                    className="flex-1 px-4 py-3 bg-neutral-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-neutral-900 transition-all outline-none"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                />
                                <button 
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="p-3 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-all disabled:opacity-50 disabled:hover:bg-neutral-900"
                                >
                                    <Send size={20} />
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-neutral-400 gap-4">
                        <div className="w-20 h-20 bg-neutral-50 rounded-full flex items-center justify-center">
                            <MessageSquare size={40} className="text-neutral-200" />
                        </div>
                        <p className="text-sm font-medium">Selecione uma conversa para começar</p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function ChatPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-[calc(100vh-140px)] bg-white rounded-2xl border border-neutral-200">
                <Loader2 className="animate-spin text-neutral-300" size={40} />
            </div>
        }>
            <ChatContent />
        </Suspense>
    );
}
