'use client';
import { ShoppingBag, MessageCircle, Instagram } from 'lucide-react';
import { CartProvider, useCart } from '@/components/providers/CartProvider';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';

function CustomCatalogLayoutContent({ children }: { children: React.ReactNode }) {
    const { cart, cartTotal } = useCart();

    const sendOrder = () => {
        if (cart.length === 0) return;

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
        ).join('%0A');

        const text = `✨ *Novo Pedido - Catálogo Exclusivo* ✨%0A%0A${itemsList}%0A%0A💰 *Total: R$ ${cartTotal.toFixed(2)}*%0A%0AOlá! Gostaria de finalizar meu pedido destas peças exclusivas! 😊`;

        // Corrected phone number
        window.open(`https://wa.me/5565999086582?text=${text}`, '_blank');
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col">
            <header className="bg-white shadow-sm sticky top-0 z-20">
                <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
                    <img src="/logo.png" alt="Renda Café Logo" className="h-14 w-auto object-contain" />
                    <div className="flex items-center gap-4">
                        <a 
                            href="https://www.instagram.com/rendacafe/" 
                            target="_blank"
                            className="p-2 text-neutral-400 hover:text-pink-800 transition-colors"
                        >
                            <Instagram size={22} />
                        </a>
                        <div className="relative">
                            <ShoppingBag className="text-neutral-700" size={24} />
                            {cart.length > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                    {cart.length}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <main className="w-full flex-1">
                {children}
            </main>

            <footer className="bg-white border-t border-neutral-200 mt-auto py-8">
                <div className="max-w-5xl mx-auto px-4 text-center">
                    <p className="text-neutral-500 text-sm">© {new Date().getFullYear()} Renda Café. Todos os direitos reservados.</p>
                    <p className="text-neutral-400 text-xs mt-2">Tecnologia e Moda com Renda.</p>
                </div>
            </footer>

            {cart.length > 0 && (
                <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white p-4 rounded-xl shadow-xl border border-neutral-200 animate-in slide-in-from-bottom z-50">
                    <div className="flex justify-between items-center mb-4">
                        <span className="font-bold text-neutral-900">{cart.length} itens no carrinho</span>
                    </div>
                    <button
                        onClick={sendOrder}
                        className="w-full bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2"
                    >
                        <MessageCircle size={20} />
                        Enviar Pedido no WhatsApp
                    </button>
                </div>
            )}
            <FloatingWhatsApp />
        </div>
    );
}

export default function CustomCatalogLayout({ children }: { children: React.ReactNode }) {
    return (
        <CartProvider>
            <CustomCatalogLayoutContent>{children}</CustomCatalogLayoutContent>
        </CartProvider>
    );
}
