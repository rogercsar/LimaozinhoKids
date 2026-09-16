'use client';

import { MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';
import { supabase } from '@/lib/supabase';
import { useState, useEffect } from 'react';

const STORE_WHATSAPP_URL = "https://api.whatsapp.com/message/R2KF3JZGCEPUI1?autoload=1&app_absent=0&utm_source=ig";

export default function FloatingWhatsApp({ isVisible = true }: { isVisible?: boolean }) {
    const { cart, cartTotal } = useCart();
    const [phoneNumber, setPhoneNumber] = useState('');

    useEffect(() => {
        const fetchConfig = async () => {
            const { data } = await supabase
                .from('company_themes')
                .select('zapi_recipient, phone')
                .limit(1)
                .maybeSingle();
            
            if (data?.zapi_recipient) {
                setPhoneNumber(data.zapi_recipient.replace(/\D/g, ''));
            } else if (data?.phone) {
                setPhoneNumber(data.phone.replace(/\D/g, ''));
            }
        };
        fetchConfig();
    }, []);

    const handleWhatsAppClick = () => {
        let message = '';
        
        if (cart.length > 0) {
            // Group items to show quantities
            const grouped = cart.reduce((acc: any, item: any) => {
                const key = `${item.id}-${item.sizes?.name || item.size}-${item.colors?.name || item.color}`;
                if (!acc[key]) {
                    acc[key] = { ...item, cartQuantity: 1 };
                } else {
                    acc[key].cartQuantity += 1;
                }
                return acc;
            }, {});

            const itemsList = Object.values(grouped).map((p: any) => 
                `• ${p.cartQuantity}x ${p.name} (${p.sizes?.name || p.size || 'UN'} | ${p.colors?.name || p.color || 'Padrão'}) - R$ ${(p.cartQuantity * Number(p.sale_price)).toFixed(2)}`
            ).join('\n');

            message = `Olá! Tenho itens no meu carrinho e gostaria de tirar uma dúvida ou finalizar meu pedido:\n\n${itemsList}\n\n*Total: R$ ${cartTotal.toFixed(2)}*\n\nPoderia me ajudar? 😊`;
            
            // Send Z-API notification in background
            import('@/lib/zapi').then(m => m.sendZApiMessage(message)).catch(() => {});

            if (phoneNumber) {
                window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
            } else {
                window.open(STORE_WHATSAPP_URL, '_blank');
            }
        } else {
            if (phoneNumber) {
                message = `Olá! Gostaria de tirar uma dúvida sobre as peças do Limãozinho Kids. 😊`;
                window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
            } else {
                window.open(STORE_WHATSAPP_URL, '_blank');
            }
        }
    };

    if (!isVisible) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3 pointer-events-none">

            {/* Main Floating Button */}
            <button
                onClick={handleWhatsAppClick}
                className="group relative w-16 h-16 bg-[#25D366] text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 pointer-events-auto"
            >
                {/* Pulse Effect */}
                <div className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20 group-hover:hidden" />
                
                <MessageCircle size={32} className="relative z-10" />

                {/* Cart Badge if items exist */}
                {cart.length > 0 && (
                    <div className="absolute -top-1 -left-1 bg-neutral-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-[#25D366] shadow-md animate-in zoom-in duration-300">
                        {cart.length}
                    </div>
                )}
            </button>
        </div>
    );
}
