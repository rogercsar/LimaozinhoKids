'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { 
    Search, Send, User, MessageSquare, RefreshCw, RotateCw, Loader2, Phone, 
    ArrowLeft, MoreVertical, Check, CheckCheck, QrCode, MessageSquarePlus, 
    CircleAlert, Paperclip, Image as ImageIcon, FileText, X, Plus,
    UserCheck, UserPlus, Package, ShoppingBag, ExternalLink, CheckCircle2, MessageCircle, Info
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface Chat {
    id: string;
    remoteJid: string;
    pushName?: string;
    unreadCount: number;
    message?: string;
    leadStatus?: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
    isCustomer?: boolean;
}

interface Message {
    id: string;
    fromMe: boolean;
    pushName?: string;
    message?: any;
    messageTimestamp: number;
    content?: string;
    mediaUrl?: string;
    mediaType?: 'image' | 'video' | 'document';
}

function ChatContent() {
    const [connectionStatus, setConnectionStatus] = useState<'loading' | 'open' | 'unpaired' | 'disconnected' | 'error'>('loading');
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [showQrModal, setShowQrModal] = useState(false);
    
    const [chats, setChats] = useState<Chat[]>([]);
    const [virtualChats, setVirtualChats] = useState<Chat[]>([]);
    const [registeredCustomerPhones, setRegisteredCustomerPhones] = useState<Set<string>>(new Set());
    const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    
    const [loading, setLoading] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [loadingQr, setLoadingQr] = useState(false);
    
    const [newMessage, setNewMessage] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'leads' | 'customers' | 'unread'>('all');
    const [leadStatusFilter, setLeadStatusFilter] = useState<string>('all');
    
    const [showContactList, setShowContactList] = useState(true);
    const [showNewChatModal, setShowNewChatModal] = useState(false);
    const [newChatPhone, setNewChatPhone] = useState('');
    const [newChatName, setNewChatName] = useState('');
    
    const [leadStatuses, setLeadStatuses] = useState<Record<string, string>>({});

    // Details Panel state
    const [showContactDetails, setShowContactDetails] = useState(false);
    const [matchedCustomer, setMatchedCustomer] = useState<any>(null);
    const [customerSalesCount, setCustomerSalesCount] = useState<number>(0);
    const [customerTotalSpent, setCustomerTotalSpent] = useState<number>(0);

    // Stock Product Modal state
    const [showProductModal, setShowProductModal] = useState(false);
    const [products, setProducts] = useState<any[]>([]);
    const [loadingProducts, setLoadingProducts] = useState(false);
    const [productSearchTerm, setProductSearchTerm] = useState('');
    const [sendingProduct, setSendingProduct] = useState<string | null>(null);
    
    const mediaInputRef = useRef<HTMLInputElement>(null);
    const documentInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const searchParams = useSearchParams();
    const targetNumber = searchParams.get('number');
    const targetName = searchParams.get('name');
    const hasProcessedUrl = useRef(false);

    // Carregamento inicial
    useEffect(() => {
        const savedVirtual = localStorage.getItem('rendacafe_virtual_chats');
        if (savedVirtual) {
            try { setVirtualChats(JSON.parse(savedVirtual)); } catch (e) {}
        }
        const savedStatuses = localStorage.getItem('rendacafe_lead_statuses');
        if (savedStatuses) {
            try { setLeadStatuses(JSON.parse(savedStatuses)); } catch (e) {}
        }

        fetchConnectionStatus();
        fetchRegisteredCustomers();
        fetchChats();
    }, []);

    // Salvar chats virtuais
    useEffect(() => {
        if (virtualChats.length > 0) {
            localStorage.setItem('rendacafe_virtual_chats', JSON.stringify(virtualChats));
        }
    }, [virtualChats]);

    // Salvar status de leads
    useEffect(() => {
        if (Object.keys(leadStatuses).length > 0) {
            localStorage.setItem('rendacafe_lead_statuses', JSON.stringify(leadStatuses));
        }
    }, [leadStatuses]);

    // Buscar detalhes do cliente quando um chat é selecionado
    useEffect(() => {
        if (selectedChat) {
            fetchCustomerDetails(selectedChat.remoteJid);
        } else {
            setMatchedCustomer(null);
        }
    }, [selectedChat]);

    const fetchCustomerDetails = async (remoteJid: string) => {
        try {
            const phone = remoteJid.split('@')[0].replace(/\D/g, '');
            const cleanShortPhone = phone.length > 10 && phone.startsWith('55') ? phone.substring(2) : phone;

            const { data } = await supabase
                .from('customers')
                .select('*')
                .or(`phone.ilike.%${cleanShortPhone}%,whatsapp.ilike.%${cleanShortPhone}%,phone.ilike.%${phone}%,whatsapp.ilike.%${phone}%`)
                .limit(1)
                .maybeSingle();

            setMatchedCustomer(data || null);

            if (data?.id) {
                const { data: sales } = await supabase
                    .from('sales')
                    .select('total_amount, total')
                    .eq('customer_id', data.id);

                if (sales) {
                    setCustomerSalesCount(sales.length);
                    const total = sales.reduce((sum: number, s: any) => sum + Number(s.total_amount || s.total || 0), 0);
                    setCustomerTotalSpent(total);
                }
            } else {
                setCustomerSalesCount(0);
                setCustomerTotalSpent(0);
            }
        } catch (e) {
            console.error('Erro ao buscar detalhes do cliente:', e);
        }
    };

    const fetchProducts = async () => {
        setLoadingProducts(true);
        try {
            const { data } = await supabase
                .from('products')
                .select('*')
                .order('name', { ascending: true });

            setProducts(data || []);
        } catch (e) {
            console.error('Erro ao buscar produtos do estoque:', e);
        } finally {
            setLoadingProducts(false);
        }
    };

    const handleSendProductToChat = async (product: any) => {
        if (!selectedChat) return;
        setSendingProduct(product.id);

        const chatJid = selectedChat.remoteJid;
        const targetPhone = chatJid.split('@')[0];

        const price = Number(product.sale_price || product.price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        const stock = product.stock_quantity ?? product.quantity ?? 0;
        const sizeColor = [product.size, product.color].filter(Boolean).join(' / ');

        let msgText = `🛍️ *PRODUTO EM DESTAQUE* ☕\n\n`;
        msgText += `📌 *Item:* ${product.name}\n`;
        msgText += `💲 *Preço:* ${price}\n`;
        if (sizeColor) msgText += `📐 *Tamanho/Cor:* ${sizeColor}\n`;
        msgText += `📦 *Estoque:* ${stock} un disponíveis\n\n`;
        msgText += `Gostaria de garantir esta peça? Responda a esta mensagem para separarmos para você! ✨`;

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
                body: JSON.stringify({ to: targetPhone, message: msgText })
            });

            if (product.image_url) {
                await fetch('/api/whatsapp/send-image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        to: targetPhone,
                        image: product.image_url,
                        caption: product.name
                    })
                }).catch(() => {});
            }

            setShowProductModal(false);
        } catch (error) {
            console.error('Erro ao enviar produto:', error);
        } finally {
            setSendingProduct(null);
        }
    };

    const fetchConnectionStatus = async () => {
        try {
            const res = await fetch('/api/whatsapp/instance?action=status');
            const data = await res.json();
            setConnectionStatus(data.state === 'open' ? 'open' : 'disconnected');
        } catch (error) {
            setConnectionStatus('disconnected');
        }
    };

    const fetchRegisteredCustomers = async () => {
        try {
            const { data } = await supabase.from('customers').select('phone, whatsapp');
            if (data) {
                const phones = new Set<string>();
                data.forEach((c: any) => {
                    if (c.phone) phones.add(c.phone.replace(/\D/g, ''));
                    if (c.whatsapp) phones.add(c.whatsapp.replace(/\D/g, ''));
                });
                setRegisteredCustomerPhones(phones);
            }
        } catch (e) {
            console.error('Erro ao buscar clientes cadastrados:', e);
        }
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

    const handleFetchQrCode = async () => {
        setLoadingQr(true);
        try {
            const res = await fetch('/api/whatsapp/instance?action=connect');
            const data = await res.json();
            if (data.base64) {
                setQrCode(data.base64);
                setConnectionStatus('unpaired');
            } else if (data.instance?.state === 'open') {
                setConnectionStatus('open');
                setQrCode(null);
            }
        } catch (e) {
            console.error('Erro ao gerar QR Code:', e);
        } finally {
            setLoadingQr(false);
        }
    };

    // Selecionar chat via URL query params
    useEffect(() => {
        if (targetNumber && !hasProcessedUrl.current && !loading) {
            let cleanTarget = targetNumber.replace(/\D/g, '');
            if (cleanTarget.length >= 10 && !cleanTarget.startsWith('55')) {
                cleanTarget = '55' + cleanTarget;
            }

            const existingChat = chats.find(c => c.remoteJid.includes(cleanTarget));
            const existingVirtual = virtualChats.find(c => c.remoteJid.includes(cleanTarget));
            
            if (existingChat) {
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
                const virtualChat: Chat = {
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

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat.remoteJid);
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

    const fetchMessages = async (remoteJid: string) => {
        setLoadingMessages(true);
        try {
            const number = remoteJid.split('@')[0];
            const res = await fetch(`/api/whatsapp/messages?number=${number}`);
            const data = await res.json();
            
            const mappedMessages = (Array.isArray(data) ? data : []).map((m: any) => ({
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

    const handleCreateNewChat = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newChatPhone.trim()) return;

        let cleanPhone = newChatPhone.replace(/\D/g, '');
        if (cleanPhone.length >= 10 && !cleanPhone.startsWith('55')) {
            cleanPhone = '55' + cleanPhone;
        }

        const newChat: Chat = {
            id: cleanPhone,
            remoteJid: `${cleanPhone}@s.whatsapp.net`,
            pushName: newChatName.trim() || `Contato (${cleanPhone})`,
            unreadCount: 0
        };

        setVirtualChats(prev => [newChat, ...prev]);
        setSelectedChat(newChat);
        setShowNewChatModal(false);
        setNewChatPhone('');
        setNewChatName('');
    };

    // Combinar chats
    const allChatsMap = new Map<string, Chat>();
    chats.forEach(c => {
        const phone = c.remoteJid.split('@')[0].replace(/\D/g, '');
        const isCustomer = registeredCustomerPhones.has(phone);
        const status = leadStatuses[c.remoteJid] || (isCustomer ? 'converted' : 'new');
        allChatsMap.set(c.remoteJid, { ...c, isCustomer, leadStatus: status as any });
    });
    virtualChats.forEach(vc => {
        if (!allChatsMap.has(vc.remoteJid)) {
            const phone = vc.remoteJid.split('@')[0].replace(/\D/g, '');
            const isCustomer = registeredCustomerPhones.has(phone);
            const status = leadStatuses[vc.remoteJid] || (isCustomer ? 'converted' : 'new');
            allChatsMap.set(vc.remoteJid, { ...vc, isCustomer, leadStatus: status as any });
        }
    });

    const allChats = Array.from(allChatsMap.values());

    // Lógica de filtragem
    const filteredChats = allChats.filter(c => {
        return (c.pushName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
               c.remoteJid.includes(searchTerm);
    });

    const isConnected = connectionStatus === 'open';

    return (
        <div className="chats-page-wrapper -m-4 md:-m-8 h-[calc(100vh-64px)] overflow-hidden flex flex-col font-sans">
            <input accept="image/*,video/*" type="file" ref={mediaInputRef} style={{ display: 'none' }} />
            <input accept=".pdf,.doc,.docx,.xls,.xlsx,.zip" type="file" ref={documentInputRef} style={{ display: 'none' }} />

            <div className="flex-1 flex bg-[var(--bg-main)] border-none rounded-none overflow-hidden">
                {/* Left Sidebar (360px) */}
                <div className={`${showContactList ? 'flex' : 'hidden'} md:flex flex-col w-full md:w-[360px] border-r border-[var(--border-color)] bg-[var(--bg-surface)] shrink-0 min-w-0`}>
                    
                    {/* Header */}
                    <div className="p-3.5 px-4 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-surface)]">
                        <div className="flex items-center gap-2.5">
                            <div className="w-[38px] h-[38px] rounded-full bg-[rgba(37,211,102,0.15)] text-[rgb(37,211,102)] flex items-center justify-center shrink-0">
                                <MessageSquare size={20} />
                            </div>
                            <span className="font-bold text-lg text-neutral-900">WhatsApp</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <button 
                                title="Iniciar Nova Conversa" 
                                onClick={() => setShowNewChatModal(true)}
                                className="w-9 h-9 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-100 transition-colors"
                            >
                                <MessageSquarePlus size={20} />
                            </button>
                            <button 
                                title="Atualizar Conversas" 
                                onClick={() => { fetchConnectionStatus(); fetchChats(); }}
                                className={`w-9 h-9 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-100 transition-colors ${loading ? 'animate-spin' : ''}`}
                            >
                                <RotateCw size={18} />
                            </button>
                            <button 
                                title="Status de Conexão / QR Code" 
                                onClick={() => { setShowQrModal(true); handleFetchQrCode(); }}
                                className="w-9 h-9 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-100 transition-colors"
                            >
                                <QrCode size={18} />
                            </button>
                        </div>
                    </div>

                    {/* Search section */}
                    <div className="p-3 border-b border-[var(--border-color)]">
                        <div className="relative flex items-center">
                            <Search size={18} className="absolute left-3 text-neutral-400" />
                            <input 
                                placeholder="Pesquisar conversa..." 
                                type="text" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-main)] text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                            />
                        </div>
                    </div>

                    {/* Chats List */}
                    <div className="flex-1 overflow-y-auto no-scrollbar">
                        {!isConnected ? (
                            <div className="p-6 text-center text-neutral-500">
                                <CircleAlert size={32} className="mx-auto mb-2 text-[#e74c3c]" />
                                <p className="font-semibold text-neutral-900 text-sm mb-1">Aparelho Desconectado</p>
                                <p className="text-xs mb-3 text-neutral-500">Escaneie o QR Code em Configurações para carregar seus chats.</p>
                                <button 
                                    onClick={() => { setShowQrModal(true); handleFetchQrCode(); }}
                                    className="px-3 py-1.5 text-xs bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors inline-flex items-center gap-1.5 font-medium"
                                >
                                    <QrCode size={14} /> Escanear QR Code
                                </button>
                            </div>
                        ) : filteredChats.length === 0 ? (
                            <div className="p-8 text-center text-neutral-400 text-xs font-medium">
                                Nenhuma conversa encontrada.
                            </div>
                        ) : (
                            <div className="divide-y divide-neutral-100">
                                {filteredChats.map((chat) => (
                                    <button
                                        key={chat.remoteJid}
                                        onClick={() => setSelectedChat(chat)}
                                        className={`w-full p-3 flex items-center gap-3 transition-all hover:bg-neutral-50 text-left relative ${selectedChat?.remoteJid === chat.remoteJid ? 'bg-neutral-100/70 border-l-4 border-l-[#25D366]' : ''}`}
                                    >
                                        <div className="w-10 h-10 bg-neutral-200 rounded-full flex items-center justify-center text-neutral-600 shrink-0 font-bold text-sm">
                                            {chat.pushName ? chat.pushName[0].toUpperCase() : <User size={20} />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-center mb-0.5 gap-2">
                                                <span className="font-bold text-neutral-900 text-sm truncate">
                                                    {chat.pushName || chat.remoteJid.split('@')[0]}
                                                </span>
                                                {chat.unreadCount > 0 && (
                                                    <span className="bg-[#25D366] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                                                        {chat.unreadCount}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-neutral-400 truncate mt-0.5">
                                                {chat.remoteJid.split('@')[0]}
                                            </p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Area (Main Conversation View + Drawer Panel) */}
                <div className={`${!showContactList || selectedChat ? 'flex' : 'hidden md:flex'} flex-1 flex-row bg-[var(--bg-main)] relative min-w-0 overflow-hidden`}>
                    {!isConnected ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-neutral-500 p-8 text-center">
                            <div className="w-16 h-16 rounded-full bg-[rgba(231,76,60,0.15)] text-[rgb(231,76,60)] flex items-center justify-center mb-4">
                                <QrCode size={36} />
                            </div>
                            <h3 className="text-xl font-bold text-neutral-900 mb-1">WhatsApp Não Conectado</h3>
                            <p className="text-sm text-neutral-500 max-w-md mb-4 leading-relaxed">
                                Sua instância da API do WhatsApp está desconectada. Escaneie o QR Code no seu celular para visualizar conversas e enviar mensagens.
                            </p>
                            <button 
                                onClick={() => { setShowQrModal(true); handleFetchQrCode(); }}
                                className="px-4.5 py-2.5 bg-neutral-900 text-white rounded-xl hover:bg-neutral-800 transition-colors inline-flex items-center gap-2 text-sm font-bold shadow-md"
                            >
                                <QrCode size={18} /> Escanear QR Code em Configurações
                            </button>
                        </div>
                    ) : selectedChat ? (
                        <>
                            {/* Main Chat Conversation Container */}
                            <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
                                {/* Chat Header */}
                                <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-surface)] z-20 min-w-0">
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                        <button 
                                            onClick={() => setShowContactList(true)}
                                            className="md:hidden p-1.5 -ml-1 text-neutral-500 hover:bg-neutral-100 rounded-lg shrink-0"
                                        >
                                            <ArrowLeft size={22} />
                                        </button>
                                        <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-600 font-bold shrink-0">
                                            {selectedChat.pushName ? selectedChat.pushName[0].toUpperCase() : <User size={22} />}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-bold text-neutral-900 text-sm leading-tight truncate">
                                                {matchedCustomer?.name || selectedChat.pushName || selectedChat.remoteJid.split('@')[0]}
                                            </h3>
                                            <p className="text-xs text-neutral-400 truncate">{selectedChat.remoteJid.split('@')[0]}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <button 
                                            onClick={() => fetchMessages(selectedChat.remoteJid)}
                                            className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                                            title="Atualizar mensagens"
                                        >
                                            <RotateCw size={18} className={loadingMessages ? 'animate-spin' : ''} />
                                        </button>
                                        <button 
                                            onClick={() => setShowContactDetails(!showContactDetails)}
                                            className={`p-2 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold ${showContactDetails ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
                                            title="Ver Detalhes do Contato"
                                        >
                                            <UserCheck size={18} />
                                            <span className="hidden sm:inline">Detalhes</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Mensagens */}
                                <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 no-scrollbar bg-neutral-50/50">
                                    {loadingMessages && messages.length === 0 ? (
                                        <div className="flex items-center justify-center h-full">
                                            <Loader2 className="animate-spin text-neutral-300" size={40} />
                                        </div>
                                    ) : (
                                        <div className="flex flex-col gap-3">
                                            {messages.map((msg) => (
                                                <div 
                                                    key={msg.id} 
                                                    className={`flex flex-col ${msg.fromMe ? 'items-end' : 'items-start'}`}
                                                >
                                                    <div 
                                                        className={`max-w-[85%] md:max-w-[65%] px-4 py-2.5 rounded-2xl text-sm shadow-sm relative ${
                                                            msg.fromMe 
                                                            ? 'bg-neutral-900 text-white rounded-br-none' 
                                                            : 'bg-white border border-neutral-200 text-neutral-900 rounded-bl-none'
                                                        }`}
                                                    >
                                                        <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.content}</p>
                                                        <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${msg.fromMe ? 'text-neutral-400' : 'text-neutral-400'}`}>
                                                            <span>{new Date(msg.messageTimestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                            {msg.fromMe && <CheckCheck size={14} className="text-[#25D366]" />}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Formulário de Envio com Botão de Produto do Estoque */}
                                <div className="p-3 md:p-4 bg-[var(--bg-surface)] border-t border-[var(--border-color)]">
                                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                                        <button 
                                            type="button"
                                            onClick={() => { setShowProductModal(true); fetchProducts(); }}
                                            className="px-3 py-2 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded-full transition-colors flex items-center gap-1.5 text-xs font-bold shrink-0 border border-amber-200"
                                            title="Enviar produto do estoque no chat"
                                        >
                                            <Package size={16} className="text-amber-700" />
                                            <span className="hidden sm:inline">Enviar Produto</span>
                                        </button>

                                        <button 
                                            type="button"
                                            onClick={() => mediaInputRef.current?.click()}
                                            className="p-2.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-full transition-colors"
                                            title="Anexar imagem/vídeo"
                                        >
                                            <ImageIcon size={20} />
                                        </button>
                                        <button 
                                            type="button"
                                            onClick={() => documentInputRef.current?.click()}
                                            className="p-2.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-full transition-colors"
                                            title="Anexar documento"
                                        >
                                            <Paperclip size={20} />
                                        </button>
                                        
                                        <input
                                            type="text"
                                            placeholder="Digite sua mensagem..."
                                            className="flex-1 px-4 py-2.5 bg-neutral-100 border-none rounded-full text-sm outline-none focus:ring-2 focus:ring-[#25D366]"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                        />

                                        <button 
                                            type="submit"
                                            disabled={!newMessage.trim()}
                                            className="p-2.5 bg-neutral-900 text-white rounded-full hover:bg-black transition-colors disabled:opacity-20 shadow-md shrink-0"
                                        >
                                            <Send size={18} />
                                        </button>
                                    </form>
                                </div>
                            </div>

                            {/* Painel Lateral: Detalhes do Contato */}
                            {showContactDetails && (
                                <div className="w-80 border-l border-[var(--border-color)] bg-[var(--bg-surface)] flex flex-col h-full overflow-y-auto no-scrollbar shrink-0 animate-in slide-in-from-right-2 duration-200">
                                    <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between">
                                        <h3 className="font-bold text-neutral-900 text-sm flex items-center gap-2">
                                            <UserCheck size={18} className="text-[#25D366]" /> Detalhes do Contato
                                        </h3>
                                        <button 
                                            onClick={() => setShowContactDetails(false)}
                                            className="p-1 text-neutral-400 hover:text-neutral-700 rounded-lg"
                                        >
                                            <X size={18} />
                                        </button>
                                    </div>

                                    <div className="p-5 space-y-6">
                                        {/* Contact Header Avatar */}
                                        <div className="flex flex-col items-center text-center space-y-2">
                                            <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-700 font-bold text-2xl shadow-sm border border-neutral-200">
                                                {matchedCustomer?.name ? matchedCustomer.name[0].toUpperCase() : selectedChat.pushName ? selectedChat.pushName[0].toUpperCase() : <User size={36} />}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-neutral-900 text-base leading-tight">
                                                    {matchedCustomer?.name || selectedChat.pushName || 'Contato WhatsApp'}
                                                </h4>
                                                <p className="text-xs text-neutral-500 font-medium mt-1">
                                                    +{selectedChat.remoteJid.split('@')[0]}
                                                </p>
                                            </div>
                                            {matchedCustomer ? (
                                                <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center gap-1">
                                                    <CheckCircle2 size={12} /> Cliente Cadastrado
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center gap-1">
                                                    <MessageCircle size={12} /> Contato WhatsApp
                                                </span>
                                            )}
                                        </div>

                                        {/* Customer Information */}
                                        {matchedCustomer ? (
                                            <div className="space-y-4">
                                                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 space-y-3">
                                                    <div>
                                                        <span className="text-[10px] font-bold text-neutral-400 uppercase block">E-mail</span>
                                                        <p className="text-xs font-medium text-neutral-800 truncate">{matchedCustomer.email || 'Não informado'}</p>
                                                    </div>
                                                    <div>
                                                        <span className="text-[10px] font-bold text-neutral-400 uppercase block">Endereço</span>
                                                        <p className="text-xs font-medium text-neutral-800">{matchedCustomer.address || 'Não informado'}</p>
                                                    </div>
                                                    {matchedCustomer.cpf_cnpj && (
                                                        <div>
                                                            <span className="text-[10px] font-bold text-neutral-400 uppercase block">CPF / CNPJ</span>
                                                            <p className="text-xs font-medium text-neutral-800">{matchedCustomer.cpf_cnpj}</p>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Purchasing History Summary */}
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                                                        <span className="text-[10px] font-bold text-blue-700 uppercase block">Compras</span>
                                                        <p className="text-base font-black text-blue-900 mt-0.5">{customerSalesCount} pedidos</p>
                                                    </div>
                                                    <div className="p-3 bg-green-50 rounded-xl border border-green-100">
                                                        <span className="text-[10px] font-bold text-green-700 uppercase block">Total Gasto</span>
                                                        <p className="text-sm font-black text-green-900 mt-0.5">
                                                            {customerTotalSpent.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                        </p>
                                                    </div>
                                                </div>

                                                <Link
                                                    href={`/dashboard/customers/${matchedCustomer.id}`}
                                                    className="w-full py-2.5 bg-neutral-900 text-white font-bold text-xs rounded-xl hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-sm"
                                                >
                                                    <ExternalLink size={14} /> Ver Ficha Completa
                                                </Link>
                                            </div>
                                        ) : (
                                            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-center space-y-3">
                                                <p className="text-xs text-amber-800 font-medium leading-relaxed">
                                                    Este número ainda não está registrado na sua lista de clientes.
                                                </p>
                                                <Link
                                                    href={`/dashboard/customers/new?phone=${selectedChat.remoteJid.split('@')[0]}&name=${encodeURIComponent(selectedChat.pushName || '')}`}
                                                    className="w-full py-2.5 bg-[#25D366] text-white font-bold text-xs rounded-xl hover:bg-[#1ebd5b] transition-colors flex items-center justify-center gap-2 shadow-md block"
                                                >
                                                    <UserPlus size={14} className="inline mr-1" /> Cadastrar como Cliente
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-neutral-400">
                            <MessageSquare size={56} className="mb-4 text-neutral-200 stroke-[1]" />
                            <h2 className="text-xl font-bold text-neutral-800 mb-1">Central WhatsApp</h2>
                            <p className="text-xs text-neutral-400 max-w-xs leading-relaxed">
                                Selecione uma conversa na lista ao lado para interagir em tempo real com seu cliente ou lead.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de Seleção de Produto do Estoque */}
            {showProductModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-2xl w-full space-y-4 shadow-2xl relative max-h-[85vh] flex flex-col">
                        <button 
                            onClick={() => setShowProductModal(false)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-100"
                        >
                            <X size={20} />
                        </button>

                        <div>
                            <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                                <Package size={22} className="text-amber-600" /> Selecionar Produto do Estoque
                            </h3>
                            <p className="text-xs text-neutral-500 mt-0.5">Escolha um item para enviar os detalhes diretamente no chat do cliente.</p>
                        </div>

                        {/* Search Bar */}
                        <div className="relative">
                            <Search size={18} className="absolute left-3 top-2.5 text-neutral-400" />
                            <input 
                                type="text" 
                                placeholder="Pesquisar produto por nome, código ou categoria..."
                                value={productSearchTerm}
                                onChange={(e) => setProductSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                            />
                        </div>

                        {/* Products List */}
                        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 min-h-[300px] p-1">
                            {loadingProducts ? (
                                <div className="flex flex-col items-center justify-center h-48 gap-2 text-neutral-400">
                                    <Loader2 className="animate-spin text-neutral-500" size={32} />
                                    <span className="text-xs font-medium">Carregando produtos do estoque...</span>
                                </div>
                            ) : (
                                (() => {
                                    const filtered = products.filter(p => 
                                        (p.name || '').toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                                        (p.category || '').toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                                        (p.barcode || p.reference_code || '').toLowerCase().includes(productSearchTerm.toLowerCase())
                                    );

                                    if (filtered.length === 0) {
                                        return (
                                            <div className="text-center py-12 text-neutral-400 text-xs font-medium">
                                                Nenhum produto encontrado no estoque.
                                            </div>
                                        );
                                    }

                                    return (
                                        <div className="grid sm:grid-cols-2 gap-3">
                                            {filtered.map((prod) => {
                                                const isSending = sendingProduct === prod.id;
                                                const stock = prod.stock_quantity ?? prod.quantity ?? 0;
                                                const price = Number(prod.sale_price || prod.price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

                                                return (
                                                    <div key={prod.id} className="p-3 bg-white border border-neutral-200 rounded-xl hover:border-neutral-300 shadow-sm flex items-center gap-3">
                                                        <div className="w-14 h-14 bg-neutral-100 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-neutral-100">
                                                            {prod.image_url ? (
                                                                <img src={prod.image_url} alt={prod.name} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <Package size={24} className="text-neutral-400" />
                                                            )}
                                                        </div>

                                                        <div className="flex-1 min-w-0">
                                                            <h4 className="font-bold text-neutral-900 text-xs truncate mb-0.5">{prod.name}</h4>
                                                            <div className="flex items-center gap-2 text-[10px] text-neutral-500 mb-1">
                                                                {prod.size && <span>Tam: {prod.size}</span>}
                                                                {prod.color && <span>Cor: {prod.color}</span>}
                                                            </div>
                                                            <div className="flex items-center justify-between gap-1">
                                                                <span className="font-extrabold text-neutral-900 text-xs">{price}</span>
                                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                    {stock} em estoque
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <button
                                                            onClick={() => handleSendProductToChat(prod)}
                                                            disabled={isSending}
                                                            className="px-3 py-2 bg-neutral-900 hover:bg-black text-white font-bold text-xs rounded-lg transition-colors flex items-center gap-1 shrink-0 disabled:opacity-50"
                                                        >
                                                            {isSending ? <Loader2 className="animate-spin" size={14} /> : <Send size={14} />}
                                                            Enviar
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    );
                                })()
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal QR Code */}
            {showQrModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative">
                        <button 
                            onClick={() => setShowQrModal(false)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-100"
                        >
                            <X size={20} />
                        </button>
                        
                        <div className="text-center">
                            <h3 className="text-lg font-bold text-neutral-900">Conectar WhatsApp</h3>
                            <p className="text-xs text-neutral-500 mt-1">Abra o WhatsApp no celular e escaneie o código abaixo</p>
                        </div>

                        <div className="flex flex-col items-center justify-center min-h-[220px] bg-neutral-50 rounded-xl p-4 border border-neutral-100">
                            {loadingQr ? (
                                <div className="flex flex-col items-center gap-2">
                                    <Loader2 className="animate-spin text-neutral-500" size={32} />
                                    <span className="text-xs text-neutral-500 font-medium">Gerando QR Code...</span>
                                </div>
                            ) : qrCode ? (
                                <img src={qrCode} alt="WhatsApp QR Code" className="w-52 h-52 object-contain" />
                            ) : isConnected ? (
                                <div className="text-center text-green-600 space-y-2">
                                    <Check size={40} className="mx-auto" />
                                    <p className="font-bold text-sm">Aparelho já está conectado!</p>
                                </div>
                            ) : (
                                <button 
                                    onClick={handleFetchQrCode}
                                    className="px-4 py-2 bg-neutral-900 text-white rounded-lg text-xs font-bold"
                                >
                                    Gerar Novo QR Code
                                </button>
                            )}
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button 
                                onClick={() => { fetchConnectionStatus(); setShowQrModal(false); }}
                                className="flex-1 py-2 bg-neutral-900 text-white text-xs font-bold rounded-lg hover:bg-neutral-800 transition-colors"
                            >
                                Concluído
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Nova Conversa */}
            {showNewChatModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl relative">
                        <button 
                            onClick={() => setShowNewChatModal(false)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-100"
                        >
                            <X size={20} />
                        </button>
                        
                        <div>
                            <h3 className="text-lg font-bold text-neutral-900">Iniciar Nova Conversa</h3>
                            <p className="text-xs text-neutral-500 mt-1">Informe o número do WhatsApp com DDD</p>
                        </div>

                        <form onSubmit={handleCreateNewChat} className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-neutral-700 mb-1">Telefone / WhatsApp</label>
                                <input 
                                    type="text" 
                                    placeholder="(11) 99999-9999 ou 5511999999999"
                                    value={newChatPhone}
                                    onChange={(e) => setNewChatPhone(e.target.value)}
                                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#25D366]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-neutral-700 mb-1">Nome do Contato (Opcional)</label>
                                <input 
                                    type="text" 
                                    placeholder="Ex: Maria Silva"
                                    value={newChatName}
                                    onChange={(e) => setNewChatName(e.target.value)}
                                    className="w-full px-3 py-2 border border-neutral-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[#25D366]"
                                />
                            </div>

                            <button 
                                type="submit"
                                disabled={!newChatPhone.trim()}
                                className="w-full py-2.5 bg-neutral-900 text-white font-bold text-xs rounded-xl hover:bg-black transition-colors disabled:opacity-50"
                            >
                                Iniciar Conversa
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function ChatPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-full p-8">
                <Loader2 className="animate-spin text-neutral-400" size={32} />
            </div>
        }>
            <ChatContent />
        </Suspense>
    );
}
