'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import { ArrowLeft, Share2, ShoppingBag, CheckCircle2, ShoppingCart, Star, Instagram, X, Trash2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';

export default function ProductDetailsPage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ c?: string }> }) {
    const { id } = React.use(params);
    const { c: catalogSlug } = React.use(searchParams);
    const [product, setProduct] = useState<any>(null);
    const [mainImage, setMainImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [added, setAdded] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const { addToCart, cart, cartTotal, removeFromCart } = useCart();
    const [theme, setTheme] = useState<any>(null);
    const [catalog, setCatalog] = useState<any>(null);

    useEffect(() => {
        const fetchTheme = async () => {
            const { data } = await supabase
                .from('company_themes')
                .select('*')
                .eq('id', '00000000-0000-0000-0000-000000000001')
                .single();
            if (data) setTheme(data);
        };

        const fetchCatalogDesign = async () => {
            if (catalogSlug) {
                const { data } = await supabase
                    .from('custom_catalogs')
                    .select('*')
                    .eq('slug', catalogSlug)
                    .single();
                if (data) setCatalog(data);
            }
        };

        fetchTheme();
        fetchCatalogDesign();
    }, [catalogSlug]);

    // Dynamic Font Loading
    useEffect(() => {
        const font = catalog?.font_family || theme?.font_family;
        if (font && font !== 'Outfit' && font !== 'Inter') {
            const link = document.createElement('link');
            link.href = `https://fonts.googleapis.com/css2?family=${font.replace(/\s+/g, '+')}:wght@400;500;600;700;800;900&display=swap`;
            link.rel = 'stylesheet';
            document.head.appendChild(link);
            return () => {
                document.head.removeChild(link);
            };
        }
    }, [catalog, theme]);

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('*, categories(name), colors(name), sizes(name)')
                    .eq('id', id)
                    .single();
                if (error) throw error;
                setProduct(data);
                setMainImage(data.image_url || null);
            } catch (error) {
                console.error('Error fetching product details:', error);
                // Fallback to mock for testing UI if needed
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleAddToCart = () => {
        addToCart(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-neutral-100 border-t-pink-800 rounded-full animate-spin"></div>
                <p className="mt-4 text-neutral-400 font-bold uppercase tracking-widest text-[10px]">Buscando detalhes...</p>
            </div>
        </div>
    );

    if (!product) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
            <h2 className="text-3xl font-black text-neutral-900 mb-4">Peça não encontrada</h2>
            <p className="text-neutral-500 mb-8 max-w-xs">Pode ser que este item já tenha sido vendido ou não esteja mais no catálogo.</p>
            <Link href="/catalogo" className="px-8 py-3 bg-neutral-900 text-white rounded-2xl font-bold flex items-center gap-2 active:scale-95 transition-transform">
                <ArrowLeft size={20} /> Voltar ao catálogo
            </Link>
        </div>
    );

    const activeDesign = {
        primaryColor: catalog?.primary_color || theme?.primary_color || '#4a152b',
        secondaryColor: catalog?.secondary_color || theme?.secondary_color || '#f9a8d4',
        fontFamily: catalog?.font_family || theme?.font_family || 'Outfit',
        backgroundColor: catalog?.background_color || theme?.background_color || '#ffffff'
    };

    return (
        <div className="min-h-screen pb-32" style={{ 
            fontFamily: `'${activeDesign.fontFamily}', sans-serif`,
            backgroundColor: activeDesign.backgroundColor
        }}>
            {/* Immersive Top Bar */}
            <div className="relative h-48 overflow-hidden flex items-center justify-center" style={{ 
                background: `linear-gradient(135deg, ${activeDesign.primaryColor} 0%, ${activeDesign.secondaryColor} 100%)` 
            }}>
                {/* Blurred Background Image */}
                {theme?.banner_url && (
                    <div className="absolute inset-0 z-0 pointer-events-none">
                        <img 
                            src={theme.banner_url} 
                            alt="" 
                            className="w-full h-full object-cover blur-[2px] scale-105 opacity-60"
                        />
                        <div className="absolute inset-0 bg-black/60" />
                    </div>
                )}

                {/* Controls */}
                <div className="absolute top-0 left-0 right-0 z-20">
                    <div className="max-w-5xl mx-auto px-6 py-8 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link 
                                href={catalogSlug ? `/c/${catalogSlug}` : "/catalogo"} 
                                className="p-2.5 rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition-all border border-white/10"
                            >
                                <ArrowLeft size={22} />
                            </Link>
                            
                            {theme?.logo_url && (
                                <Link href={catalogSlug ? `/c/${catalogSlug}` : "/catalogo"} className="w-10 h-10 bg-white rounded-xl p-1 shadow-lg transition-transform hover:scale-110">
                                    <img src={theme.logo_url} alt="Logo" className="w-full h-full object-contain" />
                                </Link>
                            )}
                        </div>

                        <div className="flex items-center gap-4">
                            <a 
                                href={theme?.instagram_url || "https://www.instagram.com/limaozinhokids/"} 
                                target="_blank"
                                className="p-2.5 rounded-full bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition-all border border-white/10"
                            >
                                <Instagram size={22} />
                            </a>
                            <button 
                                onClick={() => setCartOpen(true)}
                                className="relative p-2.5 rounded-2xl bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition-all border border-white/10"
                            >
                                <ShoppingBag size={24} />
                                {cart.length > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-white text-neutral-900 text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
                                        {cart.length}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Product Title in Hero (Optional, keeping it clean for now) */}
            </div>

            <main className="max-w-5xl mx-auto pt-10">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Image Gallery Section */}
                    <div className="w-full md:w-1/2 md:p-4">
                        <div className="relative aspect-[4/5] bg-neutral-50 md:rounded-3xl overflow-hidden group">
                            {mainImage ? (
                                <img 
                                    src={mainImage} 
                                    alt={product.name} 
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-neutral-200">
                                    <ShoppingBag size={80} strokeWidth={1} />
                                    <span className="mt-4 font-black text-xs uppercase tracking-widest">Sem Imagem</span>
                                </div>
                            )}
                            
                            {/* Category Badge */}
                            {(product.categories?.name || product.category) && (
                                <div className="absolute bottom-6 left-6">
                                    <span className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-neutral-900 shadow-lg">
                                        {product.categories?.name || product.category}
                                    </span>
                                </div>
                            )}
                        </div>
                        
                        {/* Thumbnails */}
                        {([product.image_url, product.image_url_2, product.image_url_3].filter(Boolean).length > 1) && (
                            <div className="flex gap-3 px-4 md:px-0 mt-4 overflow-x-auto pb-2 no-scrollbar">
                                {[product.image_url, product.image_url_2, product.image_url_3]
                                    .filter(Boolean)
                                    .map((imgUrl, idx) => (
                                        <button 
                                            key={idx}
                                            onClick={() => setMainImage(imgUrl)}
                                            className={`relative w-20 aspect-square rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                                                mainImage === imgUrl ? 'scale-95 shadow-lg' : 'border-transparent opacity-60'
                                            }`}
                                            style={{ borderColor: mainImage === imgUrl ? activeDesign.primaryColor : 'transparent' }}
                                        >
                                            <img src={imgUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                            </div>
                        )}
                    </div>

                    {/* Product Details Section */}
                    <div className="flex-1 px-6 md:py-8">
                        <div className="flex items-center gap-1 mb-2 text-amber-500">
                            {[1,2,3,4,5].map(i => <Star key={i} size={12} fill="currentColor" />)}
                            <span className="text-[10px] font-bold text-neutral-400 ml-2 uppercase tracking-widest">Coleção Premium</span>
                        </div>
                        
                        <h1 className="text-3xl md:text-5xl font-black text-neutral-900 mb-4 tracking-tight">
                            {product.name}
                        </h1>

                        <div className="flex items-baseline gap-4 mb-8">
                            <span className="text-4xl font-black" style={{ color: activeDesign.primaryColor }}>
                                R$ {Number(product.sale_price).toFixed(2)}
                            </span>
                            {product.quantity > 0 && product.quantity <= 3 && (
                                <span className="text-[10px] font-black text-red-600 bg-red-50 px-3 py-1.5 rounded-lg uppercase tracking-widest">
                                    Últimas {product.quantity} unidades!
                                </span>
                            )}
                        </div>

                        <div className="space-y-8">
                            <div className="p-6 bg-neutral-50 rounded-3xl border border-neutral-100">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4">Sobre a peça</h3>
                                <p className="text-neutral-600 leading-relaxed text-lg">
                                    {product.description || 'Uma peça selecionada para oferecer o máximo de conforto e elegância. Perfeita para ocasiões especiais ou para se sentir incrível no dia a dia.'}
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {(product.sizes?.name || product.size) && (
                                    <div className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm">
                                        <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2">Tamanho</h3>
                                        <p className="text-xl font-black text-neutral-900">{product.sizes?.name || product.size}</p>
                                    </div>
                                )}
                                {(product.colors?.name || product.color) && (
                                    <div className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm">
                                        <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2">Cor</h3>
                                        <p className="text-xl font-black text-neutral-900">{product.colors?.name || product.color}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Desktop Add to Cart Button */}
                        <div className="hidden md:block mt-12">
                            <button
                                onClick={handleAddToCart}
                                disabled={product.quantity <= 0}
                                className={`w-full group relative flex items-center justify-center gap-4 py-6 rounded-3xl font-black uppercase tracking-widest transition-all duration-500 overflow-hidden ${
                                    added 
                                    ? 'bg-green-500 text-white shadow-2xl shadow-green-200 scale-95' 
                                    : product.quantity <= 0
                                        ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                                        : 'text-white hover:opacity-90 hover:shadow-2xl active:scale-95'
                                }`}
                                style={{ 
                                    backgroundColor: added ? '#22c55e' : (product.quantity <= 0 ? '#f5f5f5' : activeDesign.primaryColor)
                                }}
                            >
                                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                                {added ? (
                                    <>
                                        <CheckCircle2 size={24} className="animate-bounce" />
                                        ✓ Adicionado
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag size={24} />
                                        Colocar na Sacola
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            {/* Mobile Sticky CTA Bar */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 p-6 bg-white/80 backdrop-blur-xl border-t border-neutral-100 z-50 rounded-t-[40px] shadow-[0_-20px_40px_rgba(0,0,0,0.05)]">
                <button
                    onClick={handleAddToCart}
                    disabled={product.quantity <= 0}
                    className={`w-full relative flex items-center justify-center gap-4 py-5 rounded-2xl font-black uppercase tracking-widest transition-all duration-300 active:scale-95 ${
                        added 
                        ? 'bg-green-500 text-white shadow-xl shadow-green-200' 
                        : product.quantity <= 0
                            ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                            : 'text-white shadow-2xl'
                    }`}
                    style={{ 
                        backgroundColor: added ? '#22c55e' : (product.quantity <= 0 ? '#f5f5f5' : activeDesign.primaryColor)
                    }}
                >
                    {added ? (
                        <>
                            <CheckCircle2 size={22} className="animate-bounce" />
                            ✓ Adicionado
                        </>
                    ) : (
                        <>
                            <ShoppingBag size={22} />
                            Adicionar à Sacola
                        </>
                    )}
                </button>
            </div>

            <FloatingWhatsApp isVisible={!cartOpen} />

            {/* Cart Drawer */}
            {cartOpen && (
                <>
                    <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[60]" onClick={() => setCartOpen(false)} />
                    <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl flex flex-col animate-in slide-in-from-right duration-500 rounded-l-3xl">
                        <div className="p-6 border-b border-neutral-100 flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-black text-neutral-900">Sua Sacola</h2>
                                <p className="text-xs text-neutral-400 font-bold uppercase tracking-widest mt-1">{cart.length} Itens selecionados</p>
                            </div>
                            <button onClick={() => setCartOpen(false)} className="p-3 bg-neutral-50 hover:bg-neutral-100 rounded-2xl transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
                            {cart.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center px-10">
                                    <div className="w-24 h-24 bg-neutral-50 rounded-full flex items-center justify-center mb-6">
                                        <ShoppingBag size={40} className="text-neutral-200" />
                                    </div>
                                    <h3 className="text-xl font-bold text-neutral-800">Sacola vazia</h3>
                                    <p className="text-neutral-400 mt-2 text-sm">Adicione algumas peças desta vitrine exclusiva!</p>
                                </div>
                            ) : (
                                cart.map((item: any) => (
                                    <div key={item.id} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm hover:shadow-md transition-shadow relative group">
                                        <div className="w-20 h-20 bg-neutral-50 rounded-xl overflow-hidden shrink-0">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-neutral-300">
                                                    <ShoppingBag size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0 pr-6">
                                            <p className="font-bold text-neutral-900 text-sm truncate">{item.name}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] text-neutral-400 font-bold uppercase">{item.sizes?.name || item.size || 'UN'}</span>
                                                <span className="text-[10px] text-neutral-300">|</span>
                                                <span className="text-[10px] text-neutral-400 font-bold uppercase">{item.colors?.name || item.color || 'Padrão'}</span>
                                            </div>
                                            <p className="text-base font-black mt-2" style={{ color: activeDesign.primaryColor }}>
                                                R$ {Number(item.sale_price).toFixed(2)}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => removeFromCart(item.id)}
                                            className="absolute top-4 right-4 p-1.5 text-neutral-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="p-6 bg-neutral-50 rounded-t-3xl border-t border-neutral-100">
                                <div className="flex justify-between items-center mb-6">
                                    <span className="text-neutral-500 font-bold uppercase tracking-widest text-[10px]">Total do Pedido</span>
                                    <span className="text-3xl font-black text-neutral-900">R$ {cartTotal.toFixed(2)}</span>
                                </div>
                                <button
                                    onClick={() => {
                                        const grouped = cart.reduce((acc: any, item: any) => {
                                            const key = `${item.id}-${item.sizes?.name || item.size || 'UN'}-${item.colors?.name || item.color || 'Padrao'}`;
                                            if (!acc[key]) {
                                                acc[key] = { ...item, cartQuantity: 1 };
                                            } else {
                                                acc[key].cartQuantity += 1;
                                            }
                                            return acc;
                                        }, {});

                                        const itemsList = Object.values(grouped).map((p: any) => 
                                            `✅ *${p.cartQuantity}x* ${p.name}\n   🎨 Cor: ${p.colors?.name || p.color || 'Padrão'}\n   📏 Tam: ${p.sizes?.name || p.size || 'UN'}\n   💰 Subtotal: R$ ${(p.cartQuantity * Number(p.sale_price)).toFixed(2)}`
                                        ).join('%0A%0A');
                                        
                                        const text = `✨ *NOVO PEDIDO - ${theme?.company_name?.toUpperCase() || 'LIMÃOZINHO KIDS'}* ✨%0A%0A${itemsList}%0A%0A━━━━━━━━━━━━━━%0A💵 *TOTAL: R$ ${cartTotal.toFixed(2)}*%0A━━━━━━━━━━━━━━%0A%0AOlá! Gostaria de verificar a disponibilidade destas peças! 😊`;
                                        
                                        // Send Z-API notification in background
                                        import('@/lib/zapi').then(m => m.sendZApiMessage(text.replace(/%0A/g, '\n')));
                                        
                                        // Open WhatsApp for customer
                                        const finalRecipient = theme?.zapi_recipient || '';
                                        if (finalRecipient) {
                                            window.open(`https://wa.me/${finalRecipient.replace(/\D/g, '')}?text=${text}`, '_blank');
                                        }
                                    }}
                                    className="w-full bg-[#25D366] text-white font-black py-5 rounded-2xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-green-200"
                                >
                                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> 
                                    ENVIAR PEDIDO
                                </button>
                                <p className="text-center text-[10px] text-neutral-400 font-bold uppercase tracking-widest mt-4">
                                    Pagamento e entrega combinados via WhatsApp
                                </p>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Sticky Mobile Cart Button */}
            {!cartOpen && cart.length > 0 && (
                <div className="fixed bottom-6 left-4 right-4 z-[50] animate-in fade-in slide-in-from-bottom duration-500">
                    <button 
                        onClick={() => setCartOpen(true)}
                        className="w-full bg-neutral-900 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center justify-between group overflow-hidden relative"
                    >
                        <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                                <ShoppingBag size={18} />
                            </div>
                            <span className="font-black text-sm uppercase tracking-widest">{cart.length} Itens na Sacola</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="font-black text-lg">R$ {cartTotal.toFixed(2)}</span>
                            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </button>
                </div>
            )}
            
            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .no-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </div>
    );
}
