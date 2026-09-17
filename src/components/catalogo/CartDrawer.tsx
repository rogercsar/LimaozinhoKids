'use client';
import React, { useState } from 'react';
import { ShoppingBag, X, Trash2, ArrowRight, MessageCircle, CreditCard, QrCode, CheckCircle2, Copy, AlertCircle, Loader2, MapPin, Store } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { sendZApiMessage } from '@/lib/zapi';

interface CartDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    theme?: any;
}

export default function CartDrawer({ isOpen, onClose, theme }: CartDrawerProps) {
    const { cart, cartTotal, removeFromCart, clearCart } = useCart();
    
    // Checkout state
    const [view, setView] = useState<'cart' | 'checkout' | 'pix_result' | 'card_result'>('cart');
    const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card'>('pix');
    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [customerCpf, setCustomerCpf] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [deliveryType, setDeliveryType] = useState<'pickup' | 'delivery'>('pickup');
    const [customerAddress, setCustomerAddress] = useState('');
    const [customerNotes, setCustomerNotes] = useState('');
    
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [pixData, setPixData] = useState<{ qr_code_url: string; qr_code_text: string; reference_id: string } | null>(null);
    const [cardCheckoutUrl, setCardCheckoutUrl] = useState('');
    const [copied, setCopied] = useState(false);

    if (!isOpen) return null;

    // Agrupar itens com mesma variação para exibir quantidade
    const grouped = cart.reduce((acc: any, item: any) => {
        const key = `${item.id}-${item.sizes?.name || item.size || 'UN'}-${item.colors?.name || item.color || 'Padrao'}`;
        if (!acc[key]) {
            acc[key] = { ...item, cartQuantity: 1 };
        } else {
            acc[key].cartQuantity += 1;
        }
        return acc;
    }, {});
    const groupedItems: any[] = Object.values(grouped);

    // Opção 1: Enviar pedido via WhatsApp (Original preservado e aprimorado)
    const handleWhatsAppCheckout = () => {
        if (cart.length === 0) return;

        const itemsList = groupedItems.map((p: any) => 
            `✅ *${p.cartQuantity}x* ${p.name}\n   🎨 Cor: ${p.colors?.name || p.color || 'Padrão'}\n   📏 Tam: ${p.sizes?.name || p.size || 'UN'}\n   💰 Subtotal: R$ ${(p.cartQuantity * Number(p.sale_price)).toFixed(2)}`
        ).join('\n\n');
        
        const company = theme?.company_name || 'LIMÃOZINHO KIDS';
        const installmentText = cartTotal >= 100 
            ? `💳 *Cartão:* até 2x de R$ ${(cartTotal / 2).toFixed(2)} SEM JUROS (ou até 12x com juros)`
            : `💳 *Cartão:* em até 12x (2x sem juros a partir de R$ 100)`;

        const rawText = `✨ *NOVO PEDIDO - ${company.toUpperCase()}* ✨\n\n${itemsList}\n\n━━━━━━━━━━━━━━\n💵 *TOTAL: R$ ${cartTotal.toFixed(2)}*\n${installmentText}\n━━━━━━━━━━━━━━\n\nOlá! Gostaria de verificar a disponibilidade destas peças e combinar o pagamento! 😊`;
        
        // Dispara notificação Z-API em background
        sendZApiMessage(rawText);

        // Abre WhatsApp para atendimento
        const recipient = (theme?.zapi_recipient || theme?.whatsapp_url || '5565990086582').replace(/\D/g, '');
        const encodedText = encodeURIComponent(rawText);
        window.open(`https://wa.me/${recipient}?text=${encodedText}`, '_blank');
    };

    // Opção 2: Pagar Online via PagBank
    const handlePagBankSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!customerName.trim() || !customerPhone.trim()) {
            setErrorMsg('Por favor, informe seu nome e telefone/WhatsApp.');
            return;
        }

        setSubmitting(true);
        setErrorMsg('');

        try {
            const response = await fetch('/api/checkout/pagbank', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    items: groupedItems,
                    customer: {
                        name: customerName,
                        phone: customerPhone,
                        cpf: customerCpf,
                        email: customerEmail,
                        delivery_type: deliveryType === 'pickup' ? 'Retirada na Loja' : 'Entrega / Delivery',
                        address: customerAddress,
                        notes: customerNotes
                    },
                    payment_method_type: paymentMethod,
                    redirect_url: typeof window !== 'undefined' ? `${window.location.origin}/catalogo?status=success` : undefined
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Não foi possível gerar a cobrança online.');
            }

            if (paymentMethod === 'pix') {
                setPixData({
                    qr_code_url: data.qr_code_url,
                    qr_code_text: data.qr_code_text,
                    reference_id: data.reference_id
                });
                setView('pix_result');
            } else {
                setCardCheckoutUrl(data.checkout_url);
                setView('card_result');
                if (data.checkout_url) {
                    window.open(data.checkout_url, '_blank');
                }
            }
        } catch (err: any) {
            console.error('Erro no checkout PagBank:', err);
            setErrorMsg(err.message || 'Erro ao conectar ao PagBank. Você pode finalizar direto pelo WhatsApp.');
        } finally {
            setSubmitting(false);
        }
    };

    const copyPixCode = () => {
        if (!pixData?.qr_code_text) return;
        navigator.clipboard.writeText(pixData.qr_code_text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    return (
        <>
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-neutral-950/60 backdrop-blur-sm z-[60] animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Drawer */}
            <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 rounded-l-3xl overflow-hidden">
                
                {/* Header */}
                <div className="p-5 border-b border-neutral-100 flex items-center justify-between bg-white shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-lime-50 text-[#65B32E] flex items-center justify-center font-bold">
                            <ShoppingBag size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-black text-neutral-900 tracking-tight">
                                {view === 'cart' ? 'Sua Sacola' : 'Finalizar Pedido'}
                            </h2>
                            <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                                {view === 'cart' ? `${cart.length} ${cart.length === 1 ? 'item' : 'itens'}` : 'PagBank & WhatsApp'}
                            </p>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => {
                            if (view !== 'cart') setView('cart');
                            else onClose();
                        }} 
                        className="p-2.5 bg-neutral-50 hover:bg-neutral-100 text-neutral-500 rounded-2xl transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body - View 1: Cart Items */}
                {view === 'cart' && (
                    <>
                        <div className="flex-1 overflow-y-auto p-5 space-y-3 no-scrollbar">
                            {cart.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
                                    <div className="w-20 h-20 bg-lime-50 rounded-full flex items-center justify-center mb-4 text-[#65B32E]">
                                        <ShoppingBag size={36} />
                                    </div>
                                    <h3 className="text-lg font-black text-neutral-800">Sua sacola está vazia</h3>
                                    <p className="text-neutral-400 mt-1.5 text-xs max-w-xs">
                                        Explore nosso catálogo infantil e escolha peças cheias de amor e estilo!
                                    </p>
                                </div>
                            ) : (
                                groupedItems.map((item: any) => (
                                    <div 
                                        key={`${item.id}-${item.sizes?.name || item.size}-${item.colors?.name || item.color}`}
                                        className="flex items-center gap-3.5 p-3.5 bg-white rounded-2xl border border-neutral-100 shadow-xs hover:shadow-md transition-shadow relative"
                                    >
                                        <div className="w-16 h-16 bg-neutral-50 rounded-xl overflow-hidden shrink-0 border border-neutral-100">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-neutral-300">
                                                    <ShoppingBag size={18} />
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0 pr-6">
                                            <p className="font-bold text-neutral-900 text-xs truncate">{item.name}</p>
                                            
                                            <div className="flex items-center gap-1.5 mt-1 text-[10px] text-neutral-400 font-bold uppercase">
                                                <span>Tam: {item.sizes?.name || item.size || 'UN'}</span>
                                                <span>•</span>
                                                <span>{item.colors?.name || item.color || 'Padrão'}</span>
                                                {item.cartQuantity > 1 && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="text-[#65B32E] font-black">{item.cartQuantity}x</span>
                                                    </>
                                                )}
                                            </div>

                                            <p className="text-sm font-black mt-1.5 text-[#65B32E]">
                                                R$ {(item.cartQuantity * Number(item.sale_price)).toFixed(2)}
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="absolute top-3 right-3 p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                            title="Remover item"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Footer: 2 Options of Checkout */}
                        {cart.length > 0 && (
                            <div className="p-5 bg-neutral-50 border-t border-neutral-100 space-y-3.5 shrink-0">
                                <div className="flex justify-between items-end pb-2 border-b border-neutral-200/60">
                                    <div>
                                        <span className="text-neutral-500 font-bold uppercase tracking-wider text-[11px] block">Total do Pedido</span>
                                        {cartTotal >= 100 ? (
                                            <span className="text-[11px] font-black text-[#65B32E]">
                                                ou até 2x de R$ {(cartTotal / 2).toFixed(2)} sem juros
                                            </span>
                                        ) : (
                                            <span className="text-[10px] text-neutral-400 font-bold">
                                                (2x sem juros a partir de R$ 100,00)
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-2xl font-black text-neutral-900">R$ {cartTotal.toFixed(2)}</span>
                                </div>

                                <div className="space-y-2.5">
                                    {/* OPÇÃO 1: WHATSAPP */}
                                    <button
                                        onClick={handleWhatsAppCheckout}
                                        className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-black py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2.5 transition-all hover:scale-[1.01] active:scale-98 shadow-lg shadow-green-200 text-xs uppercase tracking-wider"
                                    >
                                        <MessageCircle size={18} />
                                        <span>Pedir via WhatsApp</span>
                                    </button>

                                    {/* OPÇÃO 2: CHECKOUT ONLINE PAGBANK */}
                                    <button
                                        onClick={() => {
                                            setErrorMsg('');
                                            setView('checkout');
                                        }}
                                        className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-black py-3.5 px-4 rounded-2xl flex items-center justify-between transition-all hover:scale-[1.01] active:scale-98 shadow-lg shadow-neutral-300 text-xs uppercase tracking-wider group"
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-6 h-6 rounded-lg bg-[#00A868] flex items-center justify-center text-white">
                                                <CreditCard size={14} />
                                            </div>
                                            <div className="text-left">
                                                <div className="leading-tight">Pagar Online (PagBank)</div>
                                                <div className="text-[9px] text-neutral-400 font-bold tracking-normal normal-case">
                                                    {cartTotal >= 100 ? 'Até 2x sem juros no cartão' : 'Pix ou Cartão de Crédito'}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="bg-[#00A868] text-white text-[9px] font-black px-2 py-0.5 rounded-md uppercase">
                                            {cartTotal >= 100 ? '2x Sem Juros' : 'Até 12x'}
                                        </span>
                                    </button>
                                </div>

                                <p className="text-center text-[10px] text-neutral-400 font-medium">
                                    🔒 Compra 100% protegida e segura • Limãozinho Kids
                                </p>
                            </div>
                        )}
                    </>
                )}

                {/* Body - View 2: PagBank Checkout Form */}
                {view === 'checkout' && (
                    <form onSubmit={handlePagBankSubmit} className="flex-1 flex flex-col overflow-hidden">
                        <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
                            
                            {/* Resumo do Pedido */}
                            <div className="p-3.5 bg-lime-50/70 rounded-2xl border border-lime-200/80 flex items-center justify-between">
                                <div>
                                    <span className="text-[10px] font-black uppercase tracking-wider text-lime-800">Total a pagar</span>
                                    <p className="text-xl font-black text-lime-950">R$ {cartTotal.toFixed(2)}</p>
                                </div>
                                <span className="text-xs font-bold text-lime-700 bg-white/80 px-2.5 py-1 rounded-xl shadow-xs">
                                    {cart.length} {cart.length === 1 ? 'peça' : 'peças'}
                                </span>
                            </div>

                            {/* Forma de Pagamento Online */}
                            <div>
                                <label className="block text-[11px] font-black text-neutral-700 uppercase tracking-wider mb-2">
                                    Forma de Pagamento PagBank
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('pix')}
                                        className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                                            paymentMethod === 'pix'
                                                ? 'border-[#00A868] bg-emerald-50/60 text-emerald-900 shadow-xs'
                                                : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                                        }`}
                                    >
                                        <QrCode size={20} className={paymentMethod === 'pix' ? 'text-[#00A868]' : 'text-neutral-400'} />
                                        <span>Pix Imediato</span>
                                        <span className="text-[9px] text-[#00A868] font-black">Aprovação Rápida</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('card')}
                                        className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                                            paymentMethod === 'card'
                                                ? 'border-[#00A868] bg-emerald-50/60 text-emerald-900 shadow-xs'
                                                : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
                                        }`}
                                    >
                                        <CreditCard size={20} className={paymentMethod === 'card' ? 'text-[#00A868]' : 'text-neutral-400'} />
                                        <span>Cartão de Crédito</span>
                                        <span className="text-[9px] text-[#00A868] font-black">
                                            {cartTotal >= 100 ? 'Até 2x Sem Juros' : 'Até 12x'}
                                        </span>
                                    </button>
                                </div>
                                
                                {/* Info Box sobre Parcelamento */}
                                {paymentMethod === 'card' && (
                                    <div className="mt-2 p-2.5 bg-neutral-50 rounded-xl border border-neutral-200/70 text-[11px] text-neutral-600 flex items-center gap-2">
                                        <CreditCard size={14} className="text-[#00A868] shrink-0" />
                                        <span>
                                            {cartTotal >= 100 ? (
                                                <>Compras a partir de R$ 100: <strong>até 2x sem juros</strong> (acima de 2x com juros pelo PagBank).</>
                                            ) : (
                                                <>Compras abaixo de R$ 100: <strong>1x sem juros</strong> (parcelamento em até 12x com juros).</>
                                            )}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Dados do Cliente */}
                            <div className="space-y-3 pt-1">
                                <label className="block text-[11px] font-black text-neutral-700 uppercase tracking-wider">
                                    Seus Dados
                                </label>

                                <div>
                                    <input 
                                        type="text"
                                        required
                                        placeholder="Nome completo *"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        className="w-full px-3.5 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-[#65B32E]"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <input 
                                        type="tel"
                                        required
                                        placeholder="WhatsApp / Telefone *"
                                        value={customerPhone}
                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                        className="w-full px-3.5 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-[#65B32E]"
                                    />
                                    <input 
                                        type="text"
                                        placeholder="CPF (opcional)"
                                        value={customerCpf}
                                        onChange={(e) => setCustomerCpf(e.target.value)}
                                        className="w-full px-3.5 py-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-[#65B32E]"
                                    />
                                </div>
                            </div>

                            {/* Opção de Entrega */}
                            <div className="space-y-2">
                                <label className="block text-[11px] font-black text-neutral-700 uppercase tracking-wider">
                                    Como deseja receber?
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setDeliveryType('pickup')}
                                        className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                                            deliveryType === 'pickup'
                                                ? 'border-[#65B32E] bg-lime-50 text-lime-900'
                                                : 'border-neutral-200 bg-white text-neutral-600'
                                        }`}
                                    >
                                        <Store size={14} /> Retirar na Loja
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeliveryType('delivery')}
                                        className={`p-2.5 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all ${
                                            deliveryType === 'delivery'
                                                ? 'border-[#65B32E] bg-lime-50 text-lime-900'
                                                : 'border-neutral-200 bg-white text-neutral-600'
                                        }`}
                                    >
                                        <MapPin size={14} /> Entrega / Delivery
                                    </button>
                                </div>

                                {deliveryType === 'delivery' && (
                                    <input 
                                        type="text"
                                        placeholder="Endereço de entrega (Rua, Número, Bairro)"
                                        value={customerAddress}
                                        onChange={(e) => setCustomerAddress(e.target.value)}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-semibold text-neutral-900 outline-none focus:ring-2 focus:ring-[#65B32E] mt-2"
                                    />
                                )}
                            </div>

                            {/* Alerta de Erro caso ocorra */}
                            {errorMsg && (
                                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 space-y-2">
                                    <div className="flex items-start gap-2">
                                        <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
                                        <p className="leading-relaxed">{errorMsg}</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleWhatsAppCheckout}
                                        className="w-full py-2 bg-[#25D366] text-white font-bold rounded-xl flex items-center justify-center gap-1.5 text-xs shadow-sm hover:bg-[#20bd5a]"
                                    >
                                        <MessageCircle size={14} /> Concluir pelo WhatsApp Agora
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Botões de Ação */}
                        <div className="p-5 bg-neutral-50 border-t border-neutral-100 space-y-2 shrink-0">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-[#00A868] hover:bg-[#00925a] disabled:opacity-50 text-white font-black py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-98 shadow-lg shadow-emerald-200 text-xs uppercase tracking-wider"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        <span>Processando no PagBank...</span>
                                    </>
                                ) : (
                                    <>
                                        <CreditCard size={16} />
                                        <span>Pagar R$ {cartTotal.toFixed(2)} via PagBank</span>
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => setView('cart')}
                                className="w-full py-2 text-neutral-500 hover:text-neutral-800 text-xs font-bold transition-colors"
                            >
                                ← Voltar para a sacola
                            </button>
                        </div>
                    </form>
                )}

                {/* Body - View 3: Pix PagBank QR Code Result */}
                {view === 'pix_result' && pixData && (
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <div className="flex-1 overflow-y-auto p-5 text-center space-y-4 no-scrollbar">
                            <div className="w-12 h-12 bg-emerald-100 text-[#00A868] rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle2 size={28} />
                            </div>

                            <div>
                                <h3 className="text-lg font-black text-neutral-900">Pedido Gerado com Sucesso!</h3>
                                <p className="text-xs text-neutral-500 mt-1">
                                    Ref: <span className="font-mono font-bold text-neutral-800">{pixData.reference_id}</span>
                                </p>
                            </div>

                            {/* QR Code Imagem */}
                            {pixData.qr_code_url ? (
                                <div className="p-4 bg-white rounded-2xl border-2 border-dashed border-emerald-300 inline-block shadow-sm">
                                    <img 
                                        src={pixData.qr_code_url} 
                                        alt="QR Code PagBank Pix" 
                                        className="w-48 h-48 object-contain mx-auto"
                                    />
                                </div>
                            ) : (
                                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-800 font-bold">
                                    Código Pix Copia e Cola gerado abaixo:
                                </div>
                            )}

                            {/* Copia e Cola */}
                            {pixData.qr_code_text && (
                                <div className="space-y-2 text-left">
                                    <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                                        Pix Copia e Cola
                                    </label>
                                    <div className="flex items-center gap-2 p-2 bg-neutral-100 rounded-xl">
                                        <input 
                                            readOnly 
                                            value={pixData.qr_code_text} 
                                            className="w-full bg-transparent text-[11px] font-mono text-neutral-600 outline-none truncate"
                                        />
                                        <button
                                            type="button"
                                            onClick={copyPixCode}
                                            className="p-2 bg-white hover:bg-neutral-50 rounded-lg text-neutral-700 shadow-xs shrink-0 flex items-center gap-1 text-xs font-bold"
                                        >
                                            <Copy size={14} /> {copied ? 'Copiado!' : 'Copiar'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="p-3 bg-neutral-50 rounded-xl text-[11px] text-neutral-500 leading-relaxed text-left">
                                💡 Abra o app do seu banco, escolha <strong>Pix</strong> e escaneie o QR Code ou cole o código acima para pagar instantaneamente.
                            </div>
                        </div>

                        <div className="p-5 bg-neutral-50 border-t border-neutral-100 space-y-2 shrink-0">
                            <button
                                onClick={handleWhatsAppCheckout}
                                className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-black py-3.5 rounded-2xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-lg shadow-green-200"
                            >
                                <MessageCircle size={16} />
                                <span>Já Paguei / Enviar no WhatsApp</span>
                            </button>
                            <button
                                onClick={onClose}
                                className="w-full py-2 text-neutral-500 hover:text-neutral-800 text-xs font-bold"
                            >
                                Fechar
                            </button>
                        </div>
                    </div>
                )}

                {/* Body - View 4: Cartão Checkout PagBank Result */}
                {view === 'card_result' && (
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <div className="flex-1 overflow-y-auto p-6 text-center space-y-5 no-scrollbar">
                            <div className="w-14 h-14 bg-emerald-100 text-[#00A868] rounded-full flex items-center justify-center mx-auto">
                                <CreditCard size={32} />
                            </div>

                            <div>
                                <h3 className="text-xl font-black text-neutral-900">Checkout PagBank Iniciado</h3>
                                <p className="text-xs text-neutral-500 mt-2 leading-relaxed">
                                    Sua sessão segura de pagamento foi criada no portal oficial do PagBank.
                                </p>
                            </div>

                            {cardCheckoutUrl && (
                                <a
                                    href={cardCheckoutUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full bg-[#00A868] hover:bg-[#00925a] text-white font-black py-4 px-6 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 text-xs uppercase tracking-wider"
                                >
                                    <span>Ir para o PagBank Agora</span>
                                    <ArrowRight size={16} />
                                </a>
                            )}

                            <p className="text-xs text-neutral-400">
                                Se a janela do PagBank não abriu automaticamente, clique no botão acima para concluir com Cartão de Crédito ou Débito.
                            </p>
                        </div>

                        <div className="p-5 bg-neutral-50 border-t border-neutral-100 space-y-2 shrink-0">
                            <button
                                onClick={handleWhatsAppCheckout}
                                className="w-full bg-[#25D366] text-white font-black py-3.5 rounded-2xl flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
                            >
                                <MessageCircle size={16} />
                                <span>Falar com a loja no WhatsApp</span>
                            </button>
                            <button
                                onClick={onClose}
                                className="w-full py-2 text-neutral-500 hover:text-neutral-800 text-xs font-bold"
                            >
                                Fechar
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
