'use client';
import { ShoppingBag, MessageCircle, X, Trash2, Instagram, Phone } from 'lucide-react';
import { CartProvider, useCart } from '@/components/providers/CartProvider';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import CartDrawer from '@/components/catalogo/CartDrawer';

function CatalogLayoutContent({ children }: { children: React.ReactNode }) {
    const { cart, cartTotal, removeFromCart } = useCart();
    const [cartOpen, setCartOpen] = useState(false);
    const [theme, setTheme] = useState<any>(null);

    useEffect(() => {
        const fetchTheme = async () => {
            const { data } = await supabase
                .from('company_themes')
                .select('*')
                .limit(1)
                .maybeSingle();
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
            <footer 
                className="text-white mt-16 shadow-inner"
                style={{ backgroundColor: theme?.primary_color || '#65B32E' }}
            >
                <div className="max-w-5xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-8">
                    <div>
                        <div className="bg-white/95 backdrop-blur-sm rounded-2xl p-2.5 inline-block shadow-sm mb-4">
                            <img 
                                src={theme?.logo_url || "/logo.png"} 
                                alt={theme?.company_name || "Limãozinho Kids"} 
                                className="h-10 object-contain" 
                            />
                        </div>
                        <p className="text-white/90 text-sm leading-relaxed font-medium">
                            Moda infantil com conforto, qualidade e muito estilo para quem você mais ama.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-black text-xs uppercase tracking-widest text-white mb-4">Navegação</h4>
                        <ul className="space-y-2.5 text-sm text-white/90 font-medium">
                            <li>
                                <Link href="/catalogo" className="hover:text-white hover:underline transition-all">
                                    Todos os produtos
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-black text-xs uppercase tracking-widest text-white mb-4">Contato</h4>
                        <ul className="space-y-2.5 text-sm text-white/90 font-medium">
                            <li>
                                <a 
                                    href={`https://wa.me/${(theme?.zapi_recipient || '5565990086582').replace(/\D/g, '')}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 hover:underline"
                                >
                                    <MessageCircle size={15} /> WhatsApp
                                </a>
                            </li>
                            <li>
                                <a 
                                    href={theme?.instagram_url || "https://www.instagram.com/limaozinhokids/"} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 hover:underline"
                                >
                                    <Instagram size={15} /> Instagram
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-white/20 py-4 text-center text-xs text-white/80 font-medium">
                    © {new Date().getFullYear()} {theme?.company_name || "Limãozinho Kids"}. Todos os direitos reservados.
                </div>
            </footer>

            {/* Cart Drawer */}
            <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} theme={theme} />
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
