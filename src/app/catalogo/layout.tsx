'use client';
import { ShoppingBag, MessageCircle, X, Trash2, Instagram, Phone } from 'lucide-react';
import { CartProvider, useCart } from '@/components/providers/CartProvider';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

function CatalogLayoutContent({ children }: { children: React.ReactNode }) {
    const { cart, cartTotal, removeFromCart } = useCart();
    const [cartOpen, setCartOpen] = useState(false);
    const [theme, setTheme] = useState<any>(null);

    useEffect(() => {
        const fetchTheme = async () => {
            const { data } = await supabase
                .from('company_themes')
                .select('*')
                .eq('id', '00000000-0000-0000-0000-000000000001')
                .single();
            if (data) setTheme(data);
        };
        fetchTheme();
    }, []);

    const sendOrder = () => {
        if (cart.length === 0) return;
        const itemsList = cart.map(p => `- ${p.name} (R$ ${Number(p.sale_price).toFixed(2)})`).join('%0A');
        const text = `Olá! Gostaria de fazer um pedido:%0A%0A${itemsList}%0A%0ATotal estimado: R$ ${cartTotal.toFixed(2)}%0A%0APor favor, me confirme disponibilidade e forma de pagamento. 😊`;
        window.open(`https://wa.me/5565990086582?text=${text}`, '_blank');
    };

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>


            <main className="flex-1">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-neutral-900 text-white mt-16">
                <div className="max-w-5xl mx-auto px-4 py-10 grid md:grid-cols-3 gap-8">
                    <div>
                        <img src={theme?.logo_url || "/logo.png"} alt={theme?.company_name || "Limãozinho Kids"} className="h-12 object-contain mb-4 opacity-90" />
                        <p className="text-neutral-400 text-sm leading-relaxed">Moda infantil com conforto, qualidade e muito estilo para quem você mais ama.</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-sm uppercase tracking-wider text-neutral-300 mb-3">Navegação</h4>
                        <ul className="space-y-2 text-sm text-neutral-400">
                            <li><Link href="/catalogo" className="hover:text-white transition-colors">Todos os produtos</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-sm uppercase tracking-wider text-neutral-300 mb-3">Contato</h4>
                        <ul className="space-y-2 text-sm text-neutral-400">
                            <li className="flex items-center gap-2"><MessageCircle size={14} /> WhatsApp</li>
                            <li className="flex items-center gap-2"><Instagram size={14} /> Instagram</li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-neutral-800 py-4 text-center text-xs text-neutral-500">
                    © {new Date().getFullYear()} {theme?.company_name || "Limãozinho Kids"}. Todos os direitos reservados.
                </div>
            </footer>

            {/* Cart Drawer */}
            {cartOpen && (
                <>
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" onClick={() => setCartOpen(false)} />
                    <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white z-50 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
                        <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
                            <h2 className="font-bold text-lg text-neutral-900 flex items-center gap-2">
                                <ShoppingBag size={20} /> Seu Carrinho
                            </h2>
                            <button onClick={() => setCartOpen(false)} className="p-2 hover:bg-neutral-100 rounded-full">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {cart.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-neutral-400 gap-3">
                                    <ShoppingBag size={40} className="opacity-30" />
                                    <p className="text-sm">Seu carrinho está vazio</p>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.id} className="flex items-center gap-3 p-3 bg-neutral-50 rounded-xl border border-neutral-100">
                                        <div className="w-14 h-14 bg-neutral-200 rounded-lg overflow-hidden flex-shrink-0">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-neutral-400">
                                                    <ShoppingBag size={16} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-sm text-neutral-900 truncate">{item.name}</p>
                                            <p className="text-xs font-bold" style={{ color: '#5c1a35' }}>R$ {Number(item.sale_price).toFixed(2)}</p>
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="p-1.5 text-neutral-400 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="p-4 border-t border-neutral-100 space-y-3">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-neutral-500">{cart.length} {cart.length === 1 ? 'item' : 'itens'}</span>
                                    <span className="font-bold text-lg text-neutral-900">R$ {cartTotal.toFixed(2)}</span>
                                </div>
                                <button
                                    onClick={sendOrder}
                                    className="w-full bg-green-600 text-white font-bold py-3.5 rounded-xl hover:bg-green-700 flex items-center justify-center gap-2 transition-colors shadow-lg shadow-green-600/20"
                                >
                                    <MessageCircle size={20} />
                                    Pedir via WhatsApp
                                </button>
                                <p className="text-center text-xs text-neutral-400">Você será redirecionada para o WhatsApp</p>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
    return (
        <CartProvider>
            <CatalogLayoutContent>{children}</CatalogLayoutContent>
        </CartProvider>
    );
}
