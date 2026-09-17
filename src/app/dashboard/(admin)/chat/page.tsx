'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { 
    Search, Send, User, MessageSquare, RefreshCw, RotateCw, Loader2, Phone, 
    ArrowLeft, MoreVertical, Check, CheckCheck, QrCode, MessageSquarePlus, 
    CircleAlert, Paperclip, Image as ImageIcon, FileText, X, Plus,
    UserCheck, UserPlus, Package, ShoppingBag, ExternalLink, CheckCircle2, MessageCircle, Info,
    CheckSquare, Square, Edit3, SlidersHorizontal, Zap
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useFeedback } from '@/components/ui/FeedbackModal';

interface Chat {
    id: string;
    remoteJid: string;
    pushName?: string;
    name?: string;
    profilePicUrl?: string;
    profilePictureUrl?: string;
    picture?: string;
    avatar?: string;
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
    const { toast } = useFeedback();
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

    // Modal de Envio de Produtos Aprimorado (Etapas, Multi-seleção, Filtros de Conteúdo e Edição)
    const [productModalStep, setProductModalStep] = useState<1 | 2>(1);
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
    const [productFields, setProductFields] = useState({
        name: true,
        price: true,
        size: true,
        color: true,
        category: false,
        barcode: false,
        images: true,
        link: true
    });
    const [customMessage, setCustomMessage] = useState('');
    const [isSendingProducts, setIsSendingProducts] = useState(false);
    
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

    const getPhoneVariations = (phoneStr: string): string[] => {
        const clean = (phoneStr || '').replace(/\D/g, '');
        if (!clean) return [];

        const variations = new Set<string>();
        variations.add(clean);

        let dddAndNumber = clean;
        if (clean.length >= 12 && clean.startsWith('55')) {
            dddAndNumber = clean.substring(2);
        }
        variations.add(dddAndNumber);

        if (dddAndNumber.length >= 10) {
            const ddd = dddAndNumber.substring(0, 2);
            const rest = dddAndNumber.substring(2);

            if (rest.length === 8) {
                variations.add(rest);
                variations.add(`9${rest}`);
                variations.add(`${ddd}${rest}`);
                variations.add(`${ddd}9${rest}`);
                variations.add(`55${ddd}${rest}`);
                variations.add(`55${ddd}9${rest}`);
            } else if (rest.length === 9 && rest.startsWith('9')) {
                const rest8 = rest.substring(1);
                variations.add(rest);
                variations.add(rest8);
                variations.add(`${ddd}${rest}`);
                variations.add(`${ddd}${rest8}`);
                variations.add(`55${ddd}${rest}`);
                variations.add(`55${ddd}${rest8}`);
            }
        } else if (clean.length >= 8) {
            const last8 = clean.slice(-8);
            variations.add(last8);
        }

        return Array.from(variations);
    };

    const fetchCustomerDetails = async (remoteJid: string) => {
        try {
            const rawPhone = remoteJid.split('@')[0].replace(/\D/g, '');
            const phoneVars = getPhoneVariations(rawPhone);

            const orClauses = phoneVars.map(v => `phone.ilike.%${v}%,whatsapp.ilike.%${v}%`).join(',');

            const { data } = await supabase
                .from('customers')
                .select('*')
                .or(orClauses)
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

    const compileProductMessage = (selectedProds: any[], fields: typeof productFields) => {
        if (selectedProds.length === 0) return '';

        const rawDomain = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'https://limaozinhokids.com.br');
        const baseUrl = rawDomain.endsWith('/') ? rawDomain.slice(0, -1) : rawDomain;
        const lines: string[] = [];

        if (selectedProds.length === 1) {
            const p = selectedProds[0];
            lines.push(`🛍️ *${p.name}*\n`);
            if (fields.price && (p.sale_price || p.price)) {
                const price = Number(p.sale_price || p.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                lines.push(`💰 *Preço:* ${price}`);
            }
            if (fields.size && p.size) lines.push(`📏 *Tamanho:* ${p.size}`);
            if (fields.color && p.color) lines.push(`🎨 *Cor:* ${p.color}`);
            if (fields.category && p.category) lines.push(`🏷️ *Categoria:* ${p.category}`);
            if (fields.barcode && (p.barcode || p.reference_code)) lines.push(`🔢 *Ref/Cód:* ${p.barcode || p.reference_code}`);
            if (fields.link) {
                lines.push(`\n🔗 *Confira no catálogo:* ${baseUrl}/catalogo/${p.id}`);
            }
            lines.push(`\n✨ *Gostaria de garantir este produto? Responda a esta mensagem para separarmos para você!*`);
        } else {
            lines.push(`🛍️ *CONFIRA OS PRODUTOS SELECIONADOS:* ✨\n`);
            selectedProds.forEach((p, idx) => {
                lines.push(`${idx + 1}️⃣ *${p.name}*`);
                if (fields.price && (p.sale_price || p.price)) {
                    const price = Number(p.sale_price || p.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                    lines.push(`   💰 *Preço:* ${price}`);
                }
                if (fields.size && p.size) lines.push(`   📏 *Tamanho:* ${p.size}`);
                if (fields.color && p.color) lines.push(`   🎨 *Cor:* ${p.color}`);
                if (fields.category && p.category) lines.push(`   🏷️ *Categoria:* ${p.category}`);
                if (fields.barcode && (p.barcode || p.reference_code)) lines.push(`   🔢 *Ref:* ${p.barcode || p.reference_code}`);
                lines.push('');
            });

            if (fields.link) {
                lines.push(`🔗 *Veja todos os itens no nosso catálogo online:* ${baseUrl}/catalogo\n`);
            }
            lines.push(`✨ *Qual desses você deseja reservar? Responda aqui para garantir!*`);
        }

        return lines.join('\n').trim();
    };

    const toggleProductSelection = (id: string) => {
        setSelectedProductIds(prev => 
            prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
        );
    };

    const toggleSelectAllVisibleProducts = (visibleProducts: any[]) => {
        const visibleIds = visibleProducts.map(p => p.id);
        const allVisibleSelected = visibleIds.every(id => selectedProductIds.includes(id));
        if (allVisibleSelected) {
            setSelectedProductIds(prev => prev.filter(id => !visibleIds.includes(id)));
        } else {
            setSelectedProductIds(prev => Array.from(new Set([...prev, ...visibleIds])));
        }
    };

    const handleGoToStep2 = () => {
        const selectedProds = products.filter(p => selectedProductIds.includes(p.id));
        if (selectedProds.length === 0) {
            toast.warning('Selecione pelo menos um produto para continuar.');
            return;
        }
        const generated = compileProductMessage(selectedProds, productFields);
        setCustomMessage(generated);
        setProductModalStep(2);
    };

    const handleSendProductsToChat = async () => {
        if (!selectedChat || !customMessage.trim()) return;

        setIsSendingProducts(true);

        const chatJid = selectedChat.remoteJid;
        const targetPhone = chatJid.split('@')[0];
        const selectedProds = products.filter(p => selectedProductIds.includes(p.id));

        // Optimistic UI update
        const tempMsg: Message = {
            id: Date.now().toString(),
            fromMe: true,
            messageTimestamp: Math.floor(Date.now() / 1000),
            content: customMessage
        };
        setMessages(prev => [...prev, tempMsg]);

        try {
            const prodsWithImages = selectedProds.filter(p => p.image_url);

            if (productFields.images && prodsWithImages.length > 0) {
                // Send main text message first
                await fetch('/api/whatsapp/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ to: targetPhone, message: customMessage })
                });

                // Send each product image natively with preview & caption via /api/whatsapp/send-image
                for (const prod of prodsWithImages) {
                    const price = Number(prod.sale_price || prod.price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                    const captionText = `${prod.name} - ${price}`;
                    await fetch('/api/whatsapp/send-image', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            to: targetPhone,
                            image: prod.image_url,
                            caption: captionText
                        })
                    }).catch(err => console.error('Erro enviando imagem do produto:', err));

                    // 800ms delay between sending images
                    await new Promise(r => setTimeout(r, 800));
                }
            } else {
                // Send text only
                await fetch('/api/whatsapp/send', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ to: targetPhone, message: customMessage })
                });
            }

            // Close modal & reset
            setShowProductModal(false);
            setProductModalStep(1);
            setSelectedProductIds([]);
            setCustomMessage('');
            toast.success('Produtos enviados com sucesso no WhatsApp!');
        } catch (error) {
            console.error('Erro ao enviar produtos:', error);
            toast.error('Falha ao enviar produtos via WhatsApp. Verifique a conexão API.');
        } finally {
            setIsSendingProducts(false);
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

    const [customerNameMap, setCustomerNameMap] = useState<Map<string, string>>(new Map());

    const formatPhoneNumber = (rawPhone: string) => {
        const clean = rawPhone.replace(/\D/g, '');
        if (clean.length < 8) return rawPhone;
        
        if (clean.length >= 12 && clean.startsWith('55')) {
            const ddd = clean.substring(2, 4);
            const num = clean.substring(4);
            if (num.length === 9) {
                return `+55 (${ddd}) ${num.substring(0, 5)}-${num.substring(5)}`;
            } else if (num.length === 8) {
                return `+55 (${ddd}) ${num.substring(0, 4)}-${num.substring(4)}`;
            }
        } else if (clean.length === 10 || clean.length === 11) {
            const ddd = clean.substring(0, 2);
            const num = clean.substring(2);
            if (num.length === 9) {
                return `(${ddd}) ${num.substring(0, 5)}-${num.substring(5)}`;
            } else if (num.length === 8) {
                return `(${ddd}) ${num.substring(0, 4)}-${num.substring(4)}`;
            }
        }
        return rawPhone;
    };

    const getChatDisplayName = (chat: Chat | null) => {
        if (!chat) return '';
        const rawPhone = chat.remoteJid.split('@')[0].replace(/\D/g, '');
        const phoneVars = getPhoneVariations(rawPhone);

        // 1. Procurar nome no banco de clientes cadastrados testando todas as variações do telefone
        for (const v of phoneVars) {
            const name = customerNameMap.get(v);
            if (name) return name;
        }

        // 2. Procurar pushName do WhatsApp
        const rawPush = chat.name || chat.pushName;
        if (rawPush && rawPush.trim() && !/^\d+$/.test(rawPush.trim()) && !rawPush.includes('@s.whatsapp.net')) {
            return rawPush.trim();
        }

        // 3. Formatar telefone bonitinho
        return formatPhoneNumber(rawPhone);
    };

    const getChatProfilePic = (chat: Chat | null) => {
        if (!chat) return null;
        return chat.profilePicUrl || chat.profilePictureUrl || chat.picture || chat.avatar || (chat as any).profilePic || null;
    };

    const fetchRegisteredCustomers = async () => {
        try {
            const { data } = await supabase.from('customers').select('name, phone, whatsapp');
            if (data) {
                const phones = new Set<string>();
                const map = new Map<string, string>();

                data.forEach((c: any) => {
                    const processPhone = (pStr: string) => {
                        if (!pStr) return;
                        const vars = getPhoneVariations(pStr);
                        vars.forEach(v => {
                            phones.add(v);
                            if (c.name) map.set(v, c.name);
                        });
                    };

                    processPhone(c.phone);
                    processPhone(c.whatsapp);
                });

                setRegisteredCustomerPhones(phones);
                setCustomerNameMap(map);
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
            const validChats = (Array.isArray(data) ? data : []).filter((c: any) => {
                const jid = c.remoteJid || c.id || '';
                return jid && !jid.includes('status@broadcast') && jid !== '0@s.whatsapp.net' && !jid.includes('newsletter');
            });
            setChats(validChats);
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

            // Buscar foto de perfil dinamicamente se ainda não possuir
            if (!getChatProfilePic(selectedChat)) {
                const number = selectedChat.remoteJid.split('@')[0];
                fetch(`/api/whatsapp/profile-picture?number=${number}`)
                    .then(res => res.json())
                    .then(data => {
                        if (data.profilePictureUrl) {
                            setSelectedChat(prev => prev ? { ...prev, profilePicUrl: data.profilePictureUrl } : null);
                        }
                    })
                    .catch(() => {});
            }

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
            const res = await fetch(`/api/whatsapp/messages?number=${encodeURIComponent(remoteJid)}`);
            const data = await res.json();
            
            const mappedMessages = (Array.isArray(data) ? data : []).map((m: any) => ({
                id: m.key?.id || Math.random().toString(),
                fromMe: m.key?.fromMe ?? false,
                pushName: m.pushName,
                messageTimestamp: m.messageTimestamp,
                content: m.message?.conversation || 
                         m.message?.extendedTextMessage?.text || 
                         m.message?.imageMessage?.caption ||
                         (m.message?.imageMessage ? '[Imagem]' : 
                          m.message?.documentMessage ? '[Documento]' : 
                          m.message?.audioMessage ? '[Áudio]' : '[Mensagem]')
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
        const displayName = getChatDisplayName(c);
        const rawPhone = c.remoteJid.split('@')[0];
        const search = searchTerm.toLowerCase().trim();
        return displayName.toLowerCase().includes(search) || rawPhone.includes(search);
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
                                placeholder="Pesquisar por nome ou telefone..." 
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
                                {filteredChats.map((chat) => {
                                    const displayName = getChatDisplayName(chat);
                                    const profilePic = getChatProfilePic(chat);
                                    const rawPhone = chat.remoteJid.split('@')[0];

                                    return (
                                        <button
                                            key={chat.remoteJid}
                                            onClick={() => setSelectedChat(chat)}
                                            className={`w-full p-3 flex items-center gap-3 transition-all hover:bg-neutral-50 text-left relative ${selectedChat?.remoteJid === chat.remoteJid ? 'bg-neutral-100/70 border-l-4 border-l-[#25D366]' : ''}`}
                                        >
                                            <div className="w-10 h-10 bg-neutral-200 rounded-full flex items-center justify-center text-neutral-700 font-bold shrink-0 overflow-hidden border border-neutral-100">
                                                {profilePic ? (
                                                    <img src={profilePic} alt={displayName} className="w-full h-full object-cover" />
                                                ) : (
                                                    displayName ? displayName[0].toUpperCase() : <User size={18} />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-center mb-0.5 gap-2">
                                                    <span className="font-bold text-neutral-900 text-sm truncate">
                                                        {displayName}
                                                    </span>
                                                    {chat.unreadCount > 0 && (
                                                        <span className="bg-[#25D366] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                                                            {chat.unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-neutral-400 truncate mt-0.5">
                                                    {formatPhoneNumber(rawPhone)}
                                                </p>
                                            </div>
                                        </button>
                                    );
                                })}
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
                                {(() => {
                                    const displayName = matchedCustomer?.name || getChatDisplayName(selectedChat);
                                    const profilePic = getChatProfilePic(selectedChat);
                                    const rawPhone = selectedChat.remoteJid.split('@')[0];

                                    return (
                                        <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center justify-between bg-[var(--bg-surface)] z-20 min-w-0">
                                            <div className="flex items-center gap-3 min-w-0 flex-1">
                                                <button 
                                                    onClick={() => setShowContactList(true)}
                                                    className="md:hidden p-1.5 -ml-1 text-neutral-500 hover:bg-neutral-100 rounded-lg shrink-0"
                                                >
                                                    <ArrowLeft size={22} />
                                                </button>
                                                <div className="w-10 h-10 bg-neutral-200 rounded-full flex items-center justify-center text-neutral-700 font-bold shrink-0 overflow-hidden border border-neutral-100">
                                                    {profilePic ? (
                                                        <img src={profilePic} alt={displayName} className="w-full h-full object-cover" />
                                                    ) : (
                                                        displayName ? displayName[0].toUpperCase() : <User size={20} />
                                                    )}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <h3 className="font-bold text-neutral-900 text-sm leading-tight truncate">
                                                        {displayName}
                                                    </h3>
                                                    <p className="text-xs text-neutral-400 truncate">{formatPhoneNumber(rawPhone)}</p>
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
                                    );
                                })()}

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

            {/* Modal de Seleção e Envio de Produtos do Estoque */}
            {showProductModal && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 max-w-3xl w-full space-y-4 shadow-2xl relative max-h-[90vh] flex flex-col">
                        <button 
                            onClick={() => setShowProductModal(false)}
                            className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 p-1 rounded-full hover:bg-neutral-100 z-10"
                        >
                            <X size={20} />
                        </button>

                        {/* ETAPA 1: Seleção de Produtos e Escolha de Informações */}
                        {productModalStep === 1 ? (
                            <>
                                <div className="border-b border-neutral-100 pb-3">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                                            <Package size={22} className="text-amber-600" /> Selecionar Produtos para Enviar
                                        </h3>
                                        <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                                            Etapa 1 de 2
                                        </span>
                                    </div>
                                    <p className="text-xs text-neutral-500 mt-0.5">Selecione um ou mais produtos do estoque e escolha quais informações enviar na mensagem.</p>
                                </div>

                                {/* Search Bar & Toggles Bar */}
                                <div className="space-y-3">
                                    <div className="relative">
                                        <Search size={18} className="absolute left-3 top-2.5 text-neutral-400" />
                                        <input 
                                            type="text" 
                                            placeholder="Pesquisar por nome, código de barras ou categoria..."
                                            value={productSearchTerm}
                                            onChange={(e) => setProductSearchTerm(e.target.value)}
                                            className="w-full pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                        />
                                    </div>

                                    {/* Informações que seguem na mensagem */}
                                    <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                                                <SlidersHorizontal size={14} className="text-neutral-600" /> Informações incluídas na mensagem:
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-neutral-700">
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={productFields.name}
                                                    onChange={(e) => setProductFields({ ...productFields, name: e.target.checked })}
                                                    className="rounded text-neutral-900 focus:ring-neutral-900"
                                                />
                                                <span>Nome</span>
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={productFields.price}
                                                    onChange={(e) => setProductFields({ ...productFields, price: e.target.checked })}
                                                    className="rounded text-neutral-900 focus:ring-neutral-900"
                                                />
                                                <span>Preço (R$)</span>
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={productFields.size}
                                                    onChange={(e) => setProductFields({ ...productFields, size: e.target.checked })}
                                                    className="rounded text-neutral-900 focus:ring-neutral-900"
                                                />
                                                <span>Tamanho</span>
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={productFields.color}
                                                    onChange={(e) => setProductFields({ ...productFields, color: e.target.checked })}
                                                    className="rounded text-neutral-900 focus:ring-neutral-900"
                                                />
                                                <span>Cor</span>
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={productFields.category}
                                                    onChange={(e) => setProductFields({ ...productFields, category: e.target.checked })}
                                                    className="rounded text-neutral-900 focus:ring-neutral-900"
                                                />
                                                <span>Categoria</span>
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer">
                                                <input 
                                                    type="checkbox" 
                                                    checked={productFields.barcode}
                                                    onChange={(e) => setProductFields({ ...productFields, barcode: e.target.checked })}
                                                    className="rounded text-neutral-900 focus:ring-neutral-900"
                                                />
                                                <span>Código/Ref</span>
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-green-800">
                                                <input 
                                                    type="checkbox" 
                                                    checked={productFields.images}
                                                    onChange={(e) => setProductFields({ ...productFields, images: e.target.checked })}
                                                    className="rounded text-green-600 focus:ring-green-600"
                                                />
                                                <span>Fotos com pré-visualização direta</span>
                                            </label>
                                            <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-blue-800">
                                                <input 
                                                    type="checkbox" 
                                                    checked={productFields.link}
                                                    onChange={(e) => setProductFields({ ...productFields, link: e.target.checked })}
                                                    className="rounded text-blue-600 focus:ring-blue-600"
                                                />
                                                <span>Link do Catálogo</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Products Grid */}
                                <div className="flex-1 overflow-y-auto no-scrollbar min-h-[250px] max-h-[350px] p-1">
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
                                                        const isSelected = selectedProductIds.includes(prod.id);
                                                        const stock = prod.stock_quantity ?? prod.quantity ?? 0;
                                                        const price = Number(prod.sale_price || prod.price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

                                                        return (
                                                            <div 
                                                                key={prod.id} 
                                                                onClick={() => toggleProductSelection(prod.id)}
                                                                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3 relative ${
                                                                    isSelected 
                                                                        ? 'bg-amber-50/60 border-amber-400 shadow-sm ring-2 ring-amber-400/30' 
                                                                        : 'bg-white border-neutral-200 hover:border-neutral-300'
                                                                }`}
                                                            >
                                                                <div className="text-amber-600 shrink-0">
                                                                    {isSelected ? <CheckSquare size={20} /> : <Square size={20} className="text-neutral-400" />}
                                                                </div>

                                                                <div className="w-12 h-12 bg-neutral-100 rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-neutral-100">
                                                                    {prod.image_url ? (
                                                                        <img src={prod.image_url} alt={prod.name} className="w-full h-full object-cover" />
                                                                    ) : (
                                                                        <Package size={20} className="text-neutral-400" />
                                                                    )}
                                                                </div>

                                                                <div className="flex-1 min-w-0">
                                                                    <h4 className="font-bold text-neutral-900 text-xs truncate mb-0.5">{prod.name}</h4>
                                                                    <div className="flex items-center gap-2 text-[10px] text-neutral-500 mb-0.5">
                                                                        {prod.size && <span>Tam: {prod.size}</span>}
                                                                        {prod.color && <span>Cor: {prod.color}</span>}
                                                                    </div>
                                                                    <div className="flex items-center justify-between gap-1">
                                                                        <span className="font-extrabold text-neutral-900 text-xs">{price}</span>
                                                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                                            {stock} est.
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            );
                                        })()
                                    )}
                                </div>

                                {/* Footer Step 1 */}
                                <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                                    <div className="flex items-center gap-2 text-xs">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const filtered = products.filter(p => 
                                                    (p.name || '').toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                                                    (p.category || '').toLowerCase().includes(productSearchTerm.toLowerCase()) ||
                                                    (p.barcode || p.reference_code || '').toLowerCase().includes(productSearchTerm.toLowerCase())
                                                );
                                                toggleSelectAllVisibleProducts(filtered);
                                            }}
                                            className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg"
                                        >
                                            {products.length > 0 && selectedProductIds.length === products.length ? 'Desmarcar Todos' : 'Selecionar Visíveis'}
                                        </button>
                                        <span className="font-bold text-neutral-700">
                                            {selectedProductIds.length} produto(s) selecionado(s)
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleGoToStep2}
                                        disabled={selectedProductIds.length === 0}
                                        className="w-full sm:w-auto px-5 py-2.5 bg-neutral-900 hover:bg-black text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-md"
                                    >
                                        <span>Avançar: Revisar Mensagem ({selectedProductIds.length})</span>
                                        <ArrowLeft size={16} className="rotate-180" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            /* ETAPA 2: Pré-Visualização e Edição da Mensagem */
                            <>
                                <div className="border-b border-neutral-100 pb-3 flex items-center justify-between">
                                    <div>
                                        <button
                                            onClick={() => setProductModalStep(1)}
                                            className="text-xs font-bold text-neutral-500 hover:text-neutral-900 flex items-center gap-1 mb-1"
                                        >
                                            <ArrowLeft size={14} /> Voltar para Seleção
                                        </button>
                                        <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                                            <Edit3 size={20} className="text-blue-600" /> Revisar e Editar Mensagem
                                        </h3>
                                    </div>
                                    <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">
                                        Etapa 2 de 2
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 overflow-y-auto no-scrollbar">
                                    {/* Editor de Texto */}
                                    <div className="md:col-span-2 space-y-2 flex flex-col">
                                        <label className="text-xs font-bold text-neutral-700 flex items-center justify-between">
                                            <span>Mensagem (editável antes do envio):</span>
                                            <span className="text-[10px] text-neutral-400 font-normal">{customMessage.length} caracteres</span>
                                        </label>
                                        <textarea
                                            value={customMessage}
                                            onChange={(e) => setCustomMessage(e.target.value)}
                                            className="w-full flex-1 min-h-[220px] p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366] font-mono leading-relaxed resize-none"
                                            placeholder="Digite ou ajuste a mensagem..."
                                        />
                                    </div>

                                    {/* Pré-visualização de Imagens Anexadas */}
                                    <div className="space-y-3 bg-neutral-50 p-3.5 rounded-xl border border-neutral-200 flex flex-col">
                                        <h4 className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                                            <ImageIcon size={16} className="text-green-600" /> Fotos com Pré-Visualização
                                        </h4>
                                        <p className="text-[11px] text-neutral-500">
                                            As fotos dos produtos serão enviadas diretamente no WhatsApp para que o cliente veja a pré-visualização na conversa sem precisar clicar em links.
                                        </p>

                                        <div className="flex-1 overflow-y-auto max-h-[160px] space-y-2 pt-1">
                                            {(() => {
                                                const selectedProds = products.filter(p => selectedProductIds.includes(p.id));
                                                const prodsWithImages = selectedProds.filter(p => p.image_url);

                                                if (!productFields.images || prodsWithImages.length === 0) {
                                                    return (
                                                        <div className="p-3 bg-white rounded-lg border border-dashed border-neutral-200 text-center text-[11px] text-neutral-400">
                                                            Nenhuma foto anexada. O envio será apenas em formato de texto.
                                                        </div>
                                                    );
                                                }

                                                return prodsWithImages.map(p => (
                                                    <div key={p.id} className="flex items-center gap-2 bg-white p-2 rounded-lg border border-neutral-200">
                                                        <img src={p.image_url} alt={p.name} className="w-10 h-10 object-cover rounded-md border border-neutral-100" />
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-xs font-bold text-neutral-800 truncate">{p.name}</p>
                                                            <p className="text-[10px] text-green-700 font-semibold">Pré-visualização ativa</p>
                                                        </div>
                                                    </div>
                                                ));
                                            })()}
                                        </div>
                                    </div>
                                </div>

                                {/* Footer Step 2 */}
                                <div className="pt-3 border-t border-neutral-100 flex justify-between items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setProductModalStep(1)}
                                        className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs rounded-xl transition-colors"
                                    >
                                        ← Alterar Seleção
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleSendProductsToChat}
                                        disabled={isSendingProducts || !customMessage.trim()}
                                        className="px-6 py-2.5 bg-[#25D366] hover:bg-[#1ebd5b] text-white font-bold text-xs rounded-xl transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
                                    >
                                        {isSendingProducts ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
                                        <span>Enviar ({selectedProductIds.length}) no WhatsApp</span>
                                    </button>
                                </div>
                            </>
                        )}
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
