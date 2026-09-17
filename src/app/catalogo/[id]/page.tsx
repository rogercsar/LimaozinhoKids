'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import { ArrowLeft, Share2, ShoppingBag, CheckCircle2, ShoppingCart, Star, Instagram, X, ArrowRight, CreditCard } from 'lucide-react';
import Link from 'next/link';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';
import CartDrawer from '@/components/catalogo/CartDrawer';

export default function ProductDetailsPage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ c?: string }> }) {
    const { id } = React.use(params);
    const { c: catalogSlug } = React.use(searchParams);
    const [product, setProduct] = useState<any>(null);
    const [mainImage, setMainImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [added, setAdded] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const { addToCart, cart, cartTotal } = useCart();
    const [theme, setTheme] = useState<any>(null);
    const [catalog, setCatalog] = useState<any>(null);

    useEffect(() => {
        const fetchTheme = async () => {
            const { data } = await supabase
                .from('company_themes')
                .select('*')
                .limit(1)
                .maybeSingle();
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
                <div className="w-12 h-12 border-4 border-neutral-100 border-t-[#65B32E] rounded-full animate-spin"></div>
                <p className="mt-4 text-neutral-400 font-bold uppercase tracking-widest text-[10px]">Carregando detalhes da peça...</p>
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
        primaryColor: catalog?.primary_color || theme?.primary_color || '#65B32E',
        secondaryColor: catalog?.secondary_color || theme?.secondary_color || '#FACC15',
        fontFamily: catalog?.font_family || theme?.font_family || 'Outfit',
        backgroundColor: catalog?.background_color || theme?.background_color || '#fafafa'
    };

    return (
        <div className="min-h-screen pb-32" style={{ 
            fontFamily: `'${activeDesign.fontFamily}', sans-serif`,
            backgroundColor: activeDesign.backgroundColor
        }}>
            {/* Top Navigation Bar */}
            <div className="relative overflow-hidden" style={{ 
                background: `linear-gradient(135deg, ${activeDesign.primaryColor} 0%, ${activeDesign.secondaryColor} 100%)` 
            }}>
                <div className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between relative z-20">
                    <div className="flex items-center gap-3">
                        <Link 
                            href={catalogSlug ? `/c/${catalogSlug}` : "/catalogo"} 
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-bold text-xs transition-all border border-white/20 active:scale-95 shadow-sm"
                        >
                            <ArrowLeft size={16} />
                            <span>Voltar ao Catálogo</span>
                        </Link>
                        
                        {theme?.logo_url ? (
                            <Link href={catalogSlug ? `/c/${catalogSlug}` : "/catalogo"} className="w-10 h-10 bg-white rounded-xl p-1 shadow-lg transition-transform hover:scale-110 hidden sm:block">
                                <img src={theme.logo_url} alt="Logo" className="w-full h-full object-contain" />
                            </Link>
                        ) : null}
                    </div>

                    <div className="flex items-center gap-3">
                        <a 
                            href={theme?.instagram_url || "https://www.instagram.com/limaozinhokids/"} 
                            target="_blank"
                            className="p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white hover:bg-white/30 transition-all border border-white/20"
                            title="Instagram"
                        >
                            <Instagram size={18} />
                        </a>
                        <button 
                            onClick={() => setCartOpen(true)}
                            className="relative p-2.5 rounded-xl bg-white/20 backdrop-blur-md text-white hover:bg-white/30 transition-all border border-white/20"
                            title="Sacola"
                        >
                            <ShoppingBag size={20} />
                            {cart.length > 0 && (
                                <span className="absolute -top-1 -right-1 bg-white text-neutral-900 text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
                                    {cart.length}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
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
                        <div className="flex items-center gap-1.5 mb-2">
                            <span className="text-xs">🍋</span>
                            <span className="text-[10px] font-black text-[#65B32E] uppercase tracking-widest bg-lime-50 px-2.5 py-1 rounded-lg border border-lime-200">
                                Coleção Limãozinho Kids
                            </span>
                        </div>
                        
                        <h1 className="text-3xl md:text-5xl font-black text-neutral-900 mb-4 tracking-tight">
                            {product.name}
                        </h1>

                        <div className="flex items-baseline gap-4 mb-2">
                            <span className="text-4xl font-black" style={{ color: activeDesign.primaryColor }}>
                                R$ {Number(product.sale_price).toFixed(2)}
                            </span>
                            {product.quantity > 0 && product.quantity <= 3 && (
                                <span className="text-[10px] font-black text-red-600 bg-red-50 px-3 py-1.5 rounded-lg uppercase tracking-widest">
                                    Últimas {product.quantity} unidades!
                                </span>
                            )}
                        </div>

                        {/* Informação de Parcelamento */}
                        <div className="mb-6 flex items-center gap-2 text-xs font-bold text-neutral-600 bg-neutral-50 px-3.5 py-2.5 rounded-2xl border border-neutral-100 max-w-md">
                            <CreditCard size={16} className="text-[#65B32E] shrink-0" />
                            {Number(product.sale_price) >= 100 ? (
                                <span>
                                    ou em até <strong className="text-neutral-900 font-black">2x de R$ {(Number(product.sale_price) / 2).toFixed(2)} sem juros</strong> no cartão
                                </span>
                            ) : (
                                <span className="text-neutral-500 font-medium">
                                    Em até 12x no cartão • <strong className="text-[#65B32E]">2x sem juros a partir de R$ 100</strong>
                                </span>
                            )}
                        </div>

                        <div className="space-y-8">
                            <div className="p-6 bg-neutral-50 rounded-3xl border border-neutral-100">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-4">Sobre a peça</h3>
                                <p className="text-neutral-600 leading-relaxed text-base">
                                    {product.description || 'Peça infantil e juvenil selecionada com carinho, oferecendo máximo conforto, durabilidade e estilo para os pequenos se divertirem com liberdade.'}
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

            {/* Reusable Cart Drawer with WhatsApp and PagBank Checkout */}
            <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} theme={theme} />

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
