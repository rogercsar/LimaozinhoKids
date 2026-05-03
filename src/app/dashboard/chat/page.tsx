'use client';
import { useState, useEffect, useRef } from 'react';
import { Search, Send, User, MessageSquare, RefreshCw, Loader2, Phone, ArrowLeft, MoreVertical, Check, CheckCheck } from 'lucide-react';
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
    const [showContactList, setShowContactList] = useState(true);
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
            // No mobile, ao selecionar um chat, esconde a lista
            if (typeof window !== 'undefined' && window.innerWidth < 768) {
                setShowContactList(false);
            }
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
    <div className="max-w-[1000px] mx-auto w-full overflow-x-hidden box-border">
        <div className="flex h-[calc(100vh-140px)] md:h-[calc(100vh-160px)] bg-white md:rounded-2xl overflow-hidden md:border md:border-neutral-100 md:shadow-xl" style={{ fontFamily: 'Outfit, sans-serif' }}>
            {/* Sidebar: Chats List */}
            <div className={`${showContactList ? 'flex' : 'hidden'} md:flex flex-col w-full md:w-[280px] border-r border-neutral-100 bg-neutral-50/30 shrink-0 min-w-0`}>
                <div className="p-4 bg-white border-b border-neutral-100">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="text-xl font-black text-neutral-900 tracking-tight">Conversas</h1>
                        <button 
                            onClick={fetchChats}
                            disabled={loading}
                            className={`p-2 bg-neutral-50 hover:bg-neutral-100 rounded-xl transition-all text-neutral-500 active:scale-95 ${loading ? 'animate-spin' : ''}`}
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>
                    
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-300 group-focus-within:text-neutral-900 transition-colors" size={16} />
                        <input
                            type="text"
                            placeholder="Buscar..."
                            className="w-full pl-10 pr-3 py-2 bg-neutral-100 border-none rounded-xl text-xs font-medium focus:ring-2 focus:ring-neutral-900 transition-all outline-none placeholder:text-neutral-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar">
                    <div className="divide-y divide-neutral-50">
                        {filteredChats.map((chat) => (
                            <button
                                key={chat.remoteJid}
                                onClick={() => setSelectedChat(chat)}
                                className={`w-full p-3 flex items-center gap-3 transition-all hover:bg-white relative ${selectedChat?.remoteJid === chat.remoteJid ? 'bg-white ring-1 ring-inset ring-neutral-100 shadow-sm' : ''}`}
                            >
                                <div className="w-10 h-10 bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-full flex items-center justify-center text-neutral-400 shrink-0 border border-white shadow-sm">
                                    <User size={20} />
                                </div>
                                <div className="flex-1 text-left min-w-0">
                                    <div className="flex justify-between items-center mb-0.5 gap-2">
                                        <span className="font-bold text-neutral-900 text-sm block truncate tracking-tight">
                                            {chat.pushName || chat.remoteJid.split('@')[0]}
                                        </span>
                                        {chat.unreadCount > 0 && (
                                            <span className="bg-pink-800 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full shadow-sm shrink-0">
                                                {chat.unreadCount}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-[10px] font-medium text-neutral-400 block truncate tracking-wide">
                                        {chat.remoteJid.split('@')[0]}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Main Area: Conversation */}
            <div className={`${!showContactList || selectedChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-white relative min-w-0`}>
                {selectedChat ? (
                    <>
                        {/* Chat Header */}
                        <div className="px-4 md:px-6 py-3 md:py-4 border-b border-neutral-100 flex items-center justify-between bg-white/80 backdrop-blur-md z-20 sticky top-0 min-w-0">
                            <div className="flex items-center gap-4 min-w-0 flex-1">
                                <button 
                                    onClick={() => setShowContactList(true)}
                                    className="md:hidden p-2 -ml-2 hover:bg-neutral-50 rounded-xl text-neutral-500 transition-colors shrink-0"
                                >
                                    <ArrowLeft size={24} />
                                </button>
                                <div className="w-10 h-10 md:w-12 md:h-12 bg-neutral-50 rounded-full flex items-center justify-center text-neutral-300 border border-neutral-100 shrink-0">
                                    <User size={24} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-black text-neutral-900 leading-tight tracking-tight truncate">
                                        {selectedChat.pushName || 'Contato'}
                                    </h3>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shrink-0" />
                                        <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest truncate">Online</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-1 md:gap-2 shrink-0">
                                <button 
                                    onClick={() => fetchMessages(selectedChat.remoteJid)}
                                    className="p-3 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-2xl transition-all active:scale-95"
                                    title="Sincronizar"
                                >
                                    <RefreshCw size={22} className={loadingMessages ? 'animate-spin text-pink-800' : ''} />
                                </button>
                                <button className="p-3 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-2xl transition-all active:scale-95">
                                    <MoreVertical size={22} />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-[#f8f9fb] space-y-6 no-scrollbar">
                            {loadingMessages && messages.length === 0 ? (
                                <div className="flex items-center justify-center h-full">
                                    <Loader2 className="animate-spin text-neutral-200" size={48} />
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {messages.map((msg, index) => {
                                        const prevMsg = messages[index - 1];
                                        const showAvatar = !msg.fromMe && (!prevMsg || prevMsg.fromMe);
                                        
                                        return (
                                            <div 
                                                key={msg.id} 
                                                className={`flex items-end gap-2 ${msg.fromMe ? 'justify-end' : 'justify-start'}`}
                                            >
                                                {!msg.fromMe && (
                                                    <div className="w-8 h-8 rounded-full bg-neutral-200 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-neutral-400 mb-1">
                                                        {showAvatar ? <User size={14} /> : ''}
                                                    </div>
                                                )}
                                                <div 
                                                    className={`max-w-[85%] md:max-w-[70%] px-4 py-2.5 rounded-xl text-sm shadow-sm relative transition-all hover:shadow-md ${
                                                        msg.fromMe 
                                                        ? 'bg-neutral-900 text-white rounded-br-none' 
                                                        : 'bg-white border border-neutral-100 text-neutral-800 rounded-bl-none'
                                                    }`}
                                                >
                                                    <p className="whitespace-pre-wrap break-words leading-relaxed font-medium">{msg.content}</p>
                                                    <div className={`flex items-center justify-end gap-1.5 mt-1.5 text-[9px] font-black uppercase tracking-tighter ${msg.fromMe ? 'text-neutral-400' : 'text-neutral-300'}`}>
                                                        {new Date(msg.messageTimestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        {msg.fromMe && <CheckCheck size={12} className="text-pink-400" />}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-white border-t border-neutral-100">
                            <form onSubmit={handleSendMessage} className="flex gap-3 items-center">
                                <div className="flex-1 relative group">
                                    <input
                                        type="text"
                                        placeholder="Sua mensagem aqui..."
                                        className="w-full pl-6 pr-6 py-3 bg-neutral-100 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-neutral-900 transition-all outline-none placeholder:text-neutral-400"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                    />
                                </div>
                                <button 
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="p-3 bg-neutral-900 text-white rounded-xl hover:bg-black transition-all disabled:opacity-20 active:scale-95 shadow-lg shadow-neutral-200"
                                >
                                    <Send size={20} strokeWidth={2.5} />
                                </button>
                            </form>
                            <p className="text-center text-[9px] font-bold text-neutral-300 uppercase tracking-wider mt-4">Conectado via Renda Café Evolution API</p>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-4 md:p-12">
                        <div className="w-24 h-24 md:w-32 md:h-32 bg-neutral-50 rounded-full flex items-center justify-center mb-6 md:mb-8 relative">
                            <div className="absolute inset-0 bg-neutral-100 rounded-full animate-ping opacity-20" />
                            <MessageSquare size={48} className="text-neutral-200 md:size-56" strokeWidth={1} />
                        </div>
                        <h2 className="text-xl md:text-2xl font-black text-neutral-900 mb-2 tracking-tight px-4">Central de Atendimento</h2>
                        <p className="text-neutral-400 max-w-xs font-medium leading-relaxed px-6 text-sm">Selecione uma conversa ao lado para responder suas clientes em tempo real.</p>
                        
                        <div className="mt-8 md:mt-12 grid grid-cols-2 gap-3 md:gap-4 w-full max-w-sm px-4">
                            <div className="p-3 md:p-4 bg-neutral-50 rounded-2xl md:rounded-3xl border border-neutral-100">
                                <p className="text-[9px] md:text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-1">Status</p>
                                <p className="font-black text-neutral-900 text-xs md:text-base">Conectado</p>
                            </div>
                            <div className="p-3 md:p-4 bg-neutral-50 rounded-2xl md:rounded-3xl border border-neutral-100">
                                <p className="text-[9px] md:text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-1">Sincronia</p>
                                <p className="font-black text-neutral-900 text-xs md:text-base">100%</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
    );
}

export default function ChatPage() {
    return (
        <Suspense fallback={
            <div className="flex flex-col items-center justify-center h-[calc(100vh-140px)] bg-white rounded-[40px] border border-neutral-100 shadow-sm">
                <Loader2 className="animate-spin text-pink-800" size={48} />
                <p className="mt-4 text-[10px] font-black text-neutral-400 uppercase tracking-widest">Iniciando Central de Chat...</p>
            </div>
        }>
            <ChatContent />
        </Suspense>
    );
}
