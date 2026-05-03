'use client';

import { MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/providers/CartProvider';

export default function FloatingWhatsApp() {
    const { cart, cartTotal } = useCart();
    const phoneNumber = '5565999086582';

    const handleWhatsAppClick = () => {
        let message = '';
        
        if (cart.length > 0) {
            const itemsList = cart.map((p: any) => `- ${p.name} (R$ ${Number(p.sale_price).toFixed(2)})`).join('%0A');
            message = `Olá! Tenho itens no meu carrinho e gostaria de tirar uma dúvida ou finalizar meu pedido:%0A%0A${itemsList}%0A%0ATotal: R$ ${cartTotal.toFixed(2)}%0A%0APoderia me ajudar? 😊`;
        } else {
            message = `Olá! Gostaria de tirar uma dúvida sobre as peças do catálogo. 😊`;
        }

        window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
    };

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3 pointer-events-none">
            {/* Tooltip/Label */}
            <div className="bg-white px-4 py-2 rounded-2xl shadow-xl border border-neutral-100 animate-in fade-in slide-in-from-right-4 duration-500 pointer-events-auto group cursor-pointer" onClick={handleWhatsAppClick}>
                <p className="text-[11px] font-bold text-neutral-400 uppercase tracking-widest leading-none mb-1">Dúvidas?</p>
                <p className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                    Fale conosco <span className="text-[#16a34a]">agora</span>
                </p>
            </div>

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
