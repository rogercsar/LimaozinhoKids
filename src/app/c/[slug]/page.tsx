'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import { 
    Search, ShoppingBag, Star, X, Trash2, 
    ChevronRight, ArrowRight 
} from 'lucide-react';
import Link from 'next/link';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';

export default function CustomCatalogView({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = React.use(params);
    const [catalog, setCatalog] = useState<any>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cartOpen, setCartOpen] = useState(false);
    const [addedId, setAddedId] = useState<string | null>(null);
    const { addToCart, cart, removeFromCart, cartTotal } = useCart();
    const [theme, setTheme] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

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

    useEffect(() => {
        const fetchCatalogAndProducts = async () => {
            try {
                // Fetch catalog
                const { data: catalogData, error: catalogError } = await supabase
                    .from('custom_catalogs')
                    .select('*')
                    .eq('slug', slug)
                    .single();

                if (catalogError || !catalogData) {
                    throw new Error('Catálogo não encontrado.');
                }
                setCatalog(catalogData);

                // Fetch products if there are any selected
                if (catalogData.product_ids && catalogData.product_ids.length > 0) {
                    const { data: productsData, error: productsError } = await supabase
                        .from('products')
                        .select('*, categories(name), colors(name), sizes(name)')
                        .in('id', catalogData.product_ids);

                    if (productsError) throw productsError;
                    
                    if (productsData) {
                        // Sort products based on the order of product_ids in the catalog
                        const sortedProducts = [...productsData].sort((a, b) => {
                            return catalogData.product_ids.indexOf(a.id) - catalogData.product_ids.indexOf(b.id);
                        });
                        setProducts(sortedProducts);
                    }
                }
            } catch (err: any) {
                console.error(err);
                setError(err.message || 'Erro ao carregar catálogo.');
            } finally {
                setLoading(false);
            }
        };

        fetchCatalogAndProducts();
    }, [slug]);

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-neutral-100 border-t-neutral-900 rounded-full animate-spin"></div>
                <p className="mt-4 text-neutral-400 font-bold uppercase tracking-widest text-[10px]">Carregando Vitrine...</p>
            </div>
        </div>
    );

    if (error) return (
        <div className="max-w-5xl mx-auto px-4 py-24 text-center">
            <h1 className="text-3xl font-bold text-neutral-900 mb-4">Poxa vida...</h1>
            <p className="text-neutral-500 mb-8">{error}</p>
            <Link href="/catalogo" className="text-blue-600 hover:underline">Ir para o catálogo geral</Link>
        </div>
    );

    // Pagination logic
    const totalPages = Math.ceil(products.length / itemsPerPage);
    const paginatedProducts = products.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className="min-h-screen pb-32" style={{ 
            fontFamily: theme?.font_family ? `'${theme.font_family}', sans-serif` : "'Outfit', sans-serif",
            backgroundColor: theme?.background_color || '#fafafa'
        }}>
            
            {/* Banner Section */}
            <section className="relative pt-24 pb-16 px-6 overflow-hidden bg-neutral-900">
                {catalog.theme_image_url || theme?.banner_url ? (
                    <div className="absolute inset-0 z-0 pointer-events-none">
                        <img 
                            src={catalog.theme_image_url || theme?.banner_url} 
                            alt={catalog.name} 
                            className="w-full h-full object-cover opacity-60"
                        />
                        <div className="absolute inset-0 bg-black/60" />
                    </div>
                ) : (
                    <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom right, ${theme?.primary_color || '#262626'}, ${theme?.secondary_color || '#0a0a0a'})` }} />
                )}
                
                <div className="relative z-10 max-w-3xl mx-auto text-center pt-8">
                    {theme?.logo_url && (
                        <div className="flex justify-center mb-6">
                            <div className="w-20 h-20 bg-white rounded-[24px] p-2 shadow-2xl transition-transform hover:scale-110">
                                <img src={theme.logo_url} alt="Logo" className="w-full h-full object-contain" />
                            </div>
                        </div>
                    )}
                    <div className="flex items-center justify-center gap-2 mb-4" style={{ color: theme?.secondary_color || '#f9a8d4' }}>
                        <Star size={16} fill="currentColor" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Vitrine Exclusiva</span>
                        <Star size={16} fill="currentColor" />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight drop-shadow-lg">
                        {catalog.name}
                    </h1>
                    {catalog.description && (
                        <p className="text-lg text-neutral-200/90 leading-relaxed max-w-2xl mx-auto drop-shadow-md">
                            {catalog.description}
                        </p>
                    )}
                </div>
            </section>

            {/* Products Grid */}
            <main className="max-w-5xl mx-auto px-3 py-12">
                <div className="flex items-center justify-between mb-10 px-3">
                    <div>
                        <h2 className="text-2xl font-black text-neutral-900">Nossa Seleção</h2>
                        <div className="h-1 w-12 mt-2 rounded-full" style={{ backgroundColor: theme?.primary_color || '#4a152b' }} />
                    </div>
                    <span className="text-xs font-bold text-neutral-400 bg-white px-3 py-1.5 rounded-full border border-neutral-100 shadow-sm uppercase tracking-widest">
                        {products.length} Peças
                    </span>
                </div>

                {products.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-[40px] border border-neutral-100">
                        <ShoppingBag size={48} className="mx-auto text-neutral-100 mb-4" />
                        <p className="text-neutral-400 font-bold uppercase tracking-widest text-xs">Sua vitrine está sendo preparada...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
                        {paginatedProducts.map(product => (
                            <div key={product.id} className="group bg-white rounded-3xl overflow-hidden border border-neutral-100 flex flex-col shadow-sm hover:shadow-xl transition-all duration-300">
                                <Link href={`/catalogo/${product.id}`} className="relative aspect-[4/5] overflow-hidden bg-neutral-50">
                                    {product.image_url ? (
                                        <img 
                                            src={product.image_url} 
                                            alt={product.name} 
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-neutral-200">
                                            <ShoppingBag size={32} strokeWidth={1.5} />
                                            <span className="text-[10px] font-black uppercase mt-2">Sem Foto</span>
                                        </div>
                                    )}
                                    <div className="absolute top-3 left-3">
                                        <span className="bg-white/90 backdrop-blur px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest text-neutral-900 shadow-sm">
                                            {product.categories?.name || product.category}
                                        </span>
                                    </div>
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
                                        <p className="text-xl font-black text-neutral-900 mb-4">
                                            R$ {Number(product.sale_price).toFixed(2)}
                                        </p>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Link 
                                                href={`/catalogo/${product.id}`}
                                                className="flex items-center justify-center py-2.5 bg-neutral-50 text-neutral-900 text-[10px] font-black uppercase rounded-xl hover:bg-neutral-100 active:scale-95 transition-all"
                                            >
                                                Detalhes
                                            </Link>
                                            <button
                                                onClick={() => {
                                                    addToCart(product);
                                                    setAddedId(product.id);
                                                    setTimeout(() => setAddedId(null), 1500);
                                                }}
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

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-16 mb-12">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => {setCurrentPage(p => p - 1); window.scrollTo({ top: 300, behavior: 'smooth' });}}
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
                                        onClick={() => {setCurrentPage(Number(p)); window.scrollTo({ top: 300, behavior: 'smooth' });}}
                                        className={`w-10 h-10 rounded-xl font-bold text-sm transition-all active:scale-95 shadow-sm ${
                                            currentPage === p 
                                            ? 'text-white' 
                                            : 'bg-white border border-neutral-100 text-neutral-400 hover:text-neutral-900'
                                        }`}
                                        style={{ backgroundColor: currentPage === p ? (theme?.primary_color || '#4a152b') : undefined }}
                                    >
                                        {p}
                                    </button>
                                )
                            ));
                        })()}
                    </div>

                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => {setCurrentPage(p => p + 1); window.scrollTo({ top: 300, behavior: 'smooth' });}}
                        className="p-3 rounded-xl bg-white border border-neutral-100 text-neutral-900 disabled:opacity-30 transition-all hover:bg-neutral-50 active:scale-95 shadow-sm"
                    >
                        <ArrowRight size={20} />
                    </button>
                </div>
            )}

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
                                    <div key={item.id} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-neutral-100 shadow-sm relative group">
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
                                            <p className="text-base font-black mt-2" style={{ color: theme?.primary_color || '#701c42' }}>R$ {Number(item.sale_price).toFixed(2)}</p>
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
                                        const itemsList = cart.map((p: any) => `• ${p.name} - R$ ${Number(p.sale_price).toFixed(2)}`).join('%0A');
                                        const text = `✨ *Novo Pedido - Vitrine ${catalog.name}* ✨%0A%0A${itemsList}%0A%0A💰 *Total: R$ ${cartTotal.toFixed(2)}*%0A%0AOlá! Gostaria de encomendar estas peças! 😊`;
                                        window.open(`https://wa.me/5565999086582?text=${text}`, '_blank');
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

            <FloatingWhatsApp />
            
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
