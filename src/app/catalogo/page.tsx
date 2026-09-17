'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import Link from 'next/link';
import { Search, ShoppingBag, Tag, Sparkles, X, Instagram, ArrowRight, Filter, Star } from 'lucide-react';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';
import CartDrawer from '@/components/catalogo/CartDrawer';
import { sendZApiMessage } from '@/lib/zapi';

export default function CatalogPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const { addToCart, cart, removeFromCart, cartTotal } = useCart();
    const [addedId, setAddedId] = useState<string | null>(null);
    const [cartOpen, setCartOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [theme, setTheme] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [currentSlide, setCurrentSlide] = useState(0);
    const itemsPerPage = 12;

    useEffect(() => {
        let isMounted = true;
        const fetchTheme = async () => {
            const { data } = await supabase
                .from('company_themes')
                .select('*')
                .single();
            if (data && isMounted) {
                setTheme({
                    ...data,
                    banner_images: data.banner_images || []
                });
            }
        };
        fetchTheme();
        return () => { isMounted = false; };
    }, []);

    // Slideshow logic
    useEffect(() => {
        if (theme?.banner_images && theme.banner_images.length > 1) {
            const timer = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % theme.banner_images.length);
            }, 5000);
            return () => clearInterval(timer);
        }
    }, [theme]);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        let isMounted = true;
        const fetchProducts = async () => {
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('*, categories(name), colors(name), sizes(name)')
                    .order('name');
                
                if (error) throw error;
                if (data && isMounted) {
                    const available = data.filter((p: any) => p.quantity > 0);
                    setProducts(available);
                }
            } catch (error: any) {
                if (isMounted) {
                    console.error('Erro ao carregar catálogo:', error);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };
        fetchProducts();
        return () => { isMounted = false; };
    }, []);

    const categories = ['Todos', ...Array.from(new Set(products.map(p => p.categories?.name || p.category).filter(Boolean)))];

    const filtered = products.filter(p => {
        const searchWords = searchTerm.toLowerCase().split(/\s+/).filter(w => w.length > 0);
        if (searchWords.length === 0) return selectedCategory === 'Todos' || (p.categories?.name || p.category) === selectedCategory;

        const getRelatedText = (field: any) => {
            if (!field) return '';
            if (Array.isArray(field)) return field.map(f => f.name || '').join(' ');
            return field.name || '';
        };

        const searchableText = [
            p.name,
            p.category,
            getRelatedText(p.categories),
            p.color,
            getRelatedText(p.colors),
            p.size,
            getRelatedText(p.sizes),
            p.description,
            p.reference
        ].filter(Boolean).join(' ').toLowerCase();

        const matchesSearch = searchWords.every(word => searchableText.includes(word));
        const currentCat = p.categories?.name || p.category;
        const matchesCategory = selectedCategory === 'Todos' || currentCat === selectedCategory;
        
        return matchesSearch && matchesCategory;
    });

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginatedProducts = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedCategory]);

    const handleAddToCart = (product: any) => {
        addToCart(product);
        setAddedId(product.id);
        setTimeout(() => setAddedId(null), 1500);
    };

    const banners = theme?.banner_images?.length > 0 
        ? theme.banner_images 
        : (theme?.banner_url ? [theme.banner_url] : []);

    return (
        <div className="min-h-screen pb-24" style={{ 
            fontFamily: theme?.font_family ? `'${theme.font_family}', sans-serif` : "'Outfit', sans-serif",
            backgroundColor: theme?.background_color || '#fafafa'
        }}>
            
            {/* Immersive Hero Section with Slideshow */}
            <section className="relative pt-8 pb-24 px-4 overflow-hidden min-h-[500px] flex flex-col items-center justify-center" style={{ 
                background: `linear-gradient(135deg, ${theme?.primary_color || '#65B32E'} 0%, ${theme?.secondary_color || '#FACC15'} 100%)` 
            }}>
                {/* Slideshow Background */}
                <div className="absolute inset-0 z-0 pointer-events-none">
                    {banners.map((img: string, index: number) => (
                        <div 
                            key={index}
                            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-60' : 'opacity-0'}`}
                        >
                            <img 
                                src={img} 
                                alt="" 
                                className="w-full h-full object-cover blur-[1px] scale-105"
                            />
                        </div>
                    ))}
                    <div className="absolute inset-0 bg-black/60" />
                </div>

                {/* Top Integrated Bar */}
                <div className="absolute top-0 left-0 right-0 z-20">
                    <div className="max-w-5xl mx-auto px-6 py-8 flex items-center justify-between">
                        {theme?.logo_url ? (
                            <Link href="/catalogo" className="flex items-center gap-3 group">
                                <div className="w-12 h-12 bg-white rounded-2xl p-1.5 shadow-xl transition-transform group-hover:scale-110">
                                    <img src={theme.logo_url} alt="Logo" className="w-full h-full object-contain" />
                                </div>
                                <span className="font-black text-white uppercase tracking-tighter text-xl hidden sm:block">{theme?.company_name || 'Limãozinho Kids'}</span>
                            </Link>
                        ) : (
                            <div />
                        )}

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

                {/* Hero Content */}
                <div className="max-w-2xl mx-auto text-center relative z-10 mt-16">
                    <h1 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight tracking-tight drop-shadow-lg">
                        {theme?.hero_text ? (
                            <span dangerouslySetInnerHTML={{ __html: theme.hero_text.replace(/\n/g, '<br />') }} />
                        ) : (
                            <>Roupas fofas e cheias de <span style={{ color: theme?.secondary_color || '#FACC15' }}>alegria</span>!</>
                        )}
                    </h1>
                    <p className="text-white/90 text-lg md:text-xl mb-10 font-medium drop-shadow-md">
                        {theme?.hero_description || 'Peças infantis e juvenis selecionadas com todo carinho para vestir sorrisos e momentos especiais.'}
                    </p>

                    {/* Search Bar - Glassmorphism */}
                    <div className="relative group max-w-lg mx-auto">
                        <div className="absolute inset-0 bg-white/20 blur-2xl group-focus-within:bg-white/30 transition-all rounded-[32px]"></div>
                        <div className="relative flex items-center bg-white/95 backdrop-blur-xl rounded-[28px] shadow-2xl overflow-hidden border border-white/20">
                            <Search size={20} className="ml-6 text-neutral-400" />
                            <input 
                                type="text" 
                                placeholder="O que você procura hoje?" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-5 py-5 text-neutral-900 outline-none text-base font-bold placeholder:text-neutral-400 bg-transparent"
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')} className="mr-4 p-1 text-neutral-400 hover:text-neutral-600">
                                    <X size={20} />
                                </button>
                            )}
                        </div>
                    </div>
                    
                    {/* Slideshow Indicators */}
                    {banners.length > 1 && (
                        <div className="flex justify-center gap-2 mt-8">
                            {banners.map((_: any, index: number) => (
                                <button 
                                    key={index}
                                    onClick={() => setCurrentSlide(index)}
                                    className={`h-1 rounded-full transition-all duration-300 ${index === currentSlide ? 'w-8 bg-white' : 'w-2 bg-white/30 hover:bg-white/50'}`}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Floating Category Bar - Fixo no Topo */}
            <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200 py-3 shadow-sm transition-all">
                <div className="max-w-5xl mx-auto px-4">
                    <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                        <div className="flex items-center justify-center p-2 bg-neutral-100 rounded-lg text-neutral-500 shrink-0">
                            <Filter size={16} />
                        </div>
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all active:scale-95 ${
                                    selectedCategory === cat
                                        ? 'bg-neutral-900 text-white shadow-lg shadow-neutral-200'
                                        : 'bg-white text-neutral-500 border border-neutral-200 hover:border-neutral-900 hover:text-neutral-900'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Products Grid */}
            <main className="max-w-5xl mx-auto px-3 py-8">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-4">
                        <div className="w-12 h-12 rounded-full border-4 border-neutral-200 border-t-[#65B32E] animate-spin" />
                        <p className="text-neutral-400 font-medium animate-pulse">Carregando novidades Limãozinho Kids...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-32">
                        <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Search size={32} className="text-neutral-300" />
                        </div>
                        <h3 className="text-xl font-bold text-neutral-800">Sem resultados</h3>
                        <p className="text-neutral-500 mt-2">Não encontramos nada para sua busca.</p>
                        <button 
                            onClick={() => {setSearchTerm(''); setSelectedCategory('Todos');}}
                            className="mt-6 font-bold hover:underline"
                            style={{ color: theme?.primary_color || '#65B32E' }}
                        >
                            Ver todos os produtos
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
                    {paginatedProducts.map((product) => (
                        <div 
                            key={product.id}
                            className="group bg-white rounded-[32px] border border-neutral-100 overflow-hidden hover:shadow-2xl hover:shadow-neutral-200 transition-all duration-500 flex flex-col h-full"
                        >
                                <Link href={`/catalogo/${product.id}`} className="relative aspect-[4/5] overflow-hidden bg-neutral-50">
                                    {product.image_url ? (
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-neutral-300 p-4">
                                            <ShoppingBag size={32} strokeWidth={1.5} />
                                            <span className="text-[10px] font-bold uppercase mt-2">Sem imagem</span>
                                        </div>
                                    )}
                                    
                                    <div className="absolute top-3 left-3 flex flex-col gap-1">
                                        {(product.categories?.name || product.category) && (
                                            <span className="bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest text-neutral-900 shadow-sm">
                                                {product.categories?.name || product.category}
                                            </span>
                                        )}
                                    </div>
                                    
                                    {product.quantity <= 3 && product.quantity > 0 && (
                                        <div className="absolute bottom-2 right-2">
                                            <span className="px-2 py-1 bg-red-500 text-white text-[9px] font-black uppercase rounded-lg shadow-lg">
                                                Últimas peças!
                                            </span>
                                        </div>
                                    )}
                                </Link>

                                <div className="p-4 flex flex-col flex-1">
                                    <h3 className="text-sm font-bold text-neutral-900 line-clamp-1 mb-3 group-hover:text-pink-900 transition-colors">
                                        {product.name}
                                    </h3>
                                    
                                    <div className="flex items-center gap-1 flex-wrap mb-4">
                                        <span className="text-[9px] font-bold text-neutral-400 bg-neutral-50 border border-neutral-100 px-1.5 py-0.5 rounded uppercase">
                                            {product.sizes?.name || product.size || 'UN'}
                                        </span>
                                        {(product.colors?.name || product.color) && (
                                            <span className="text-[9px] font-bold text-neutral-400 bg-neutral-50 border border-neutral-100 px-1.5 py-0.5 rounded uppercase">
                                                {product.colors?.name || product.color}
                                            </span>
                                        )}
                                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${product.quantity > 0 ? 'text-neutral-400 bg-neutral-50 border border-neutral-100' : 'text-red-500 bg-red-50 border border-red-100'}`}>
                                            Qtd: {product.quantity}
                                        </span>
                                    </div>
                                    
                                    <div className="mt-auto">
                                        <div className="mb-3">
                                            <p className="text-xl font-black text-neutral-900 leading-tight">
                                                R$ {Number(product.sale_price).toFixed(2)}
                                            </p>
                                            {Number(product.sale_price) >= 100 ? (
                                                <p className="text-[10px] font-bold text-[#65B32E] mt-0.5">
                                                    2x de R$ {(Number(product.sale_price) / 2).toFixed(2)} sem juros
                                                </p>
                                            ) : (
                                                <p className="text-[10px] text-neutral-400 font-medium mt-0.5">
                                                    Em até 12x no cartão
                                                </p>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Link 
                                                href={`/catalogo/${product.id}`}
                                                className="flex items-center justify-center py-2.5 bg-neutral-50 text-neutral-900 text-[10px] font-black uppercase rounded-xl hover:bg-neutral-100 active:scale-95 transition-all"
                                            >
                                                Detalhes
                                            </Link>
                                            <button
                                                onClick={() => handleAddToCart(product)}
                                                className={`flex items-center justify-center py-2.5 text-[10px] font-black uppercase rounded-xl active:scale-95 transition-all ${
                                                    addedId === product.id 
                                                    ? 'bg-green-500 text-white' 
                                                    : 'text-white hover:opacity-90'
                                                }`}
                                                style={{ 
                                                    backgroundColor: addedId === product.id ? '#22c55e' : (theme?.primary_color || '#171717'),
                                                    color: theme?.text_color || '#ffffff'
                                                }}
                                            >
                                                {addedId === product.id ? '✓ OK' : 'Comprar'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Reusable Cart Drawer with WhatsApp and PagBank Checkout */}
            <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} theme={theme} />

            {/* Pagination Controls */}
            {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-16">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => {setCurrentPage(p => p - 1); window.scrollTo({ top: 400, behavior: 'smooth' });}}
                            className="p-3 rounded-xl bg-white border border-neutral-100 text-neutral-900 disabled:opacity-30 transition-all hover:bg-neutral-50 active:scale-95 shadow-sm"
                        >
                            <ArrowRight className="rotate-180" size={20} />
                        </button>
                        
                        <div className="flex items-center gap-1">
                            {(() => {
                                const pages = [];
                                if (totalPages <= 5) {
                                    for (let i = 1; i <= totalPages; i++) pages.push(i);
                                } else {
                                    pages.push(1);
                                    if (currentPage > 3) pages.push('...');
                                    const start = Math.max(2, currentPage - 1);
                                    const end = Math.min(totalPages - 1, currentPage + 1);
                                    for (let i = start; i <= end; i++) pages.push(i);
                                    if (currentPage < totalPages - 2) pages.push('...');
                                    pages.push(totalPages);
                                }
                                return pages.map((p, i) => (
                                    p === '...' ? (
                                        <span key={`sep-${i}`} className="px-2 text-neutral-400 font-bold">...</span>
                                    ) : (
                                        <button
                                            key={p}
                                            onClick={() => {setCurrentPage(Number(p)); window.scrollTo({ top: 400, behavior: 'smooth' });}}
                                            className={`w-10 h-10 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-sm ${
                                                currentPage === p 
                                                ? 'text-white' 
                                                : 'bg-white border border-neutral-100 text-neutral-400 hover:text-neutral-900'
                                            }`}
                                            style={{ backgroundColor: currentPage === p ? (theme?.primary_color || '#65B32E') : undefined }}
                                        >
                                            {p}
                                        </button>
                                    )
                                ));
                            })()}
                        </div>

                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => {setCurrentPage(p => p + 1); window.scrollTo({ top: 400, behavior: 'smooth' });}}
                            className="p-3 rounded-xl bg-white border border-neutral-100 text-neutral-900 disabled:opacity-30 transition-all hover:bg-neutral-50 active:scale-95 shadow-sm"
                        >
                            <ArrowRight size={20} />
                        </button>
                    </div>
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

            <FloatingWhatsApp isVisible={!cartOpen} />
            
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

