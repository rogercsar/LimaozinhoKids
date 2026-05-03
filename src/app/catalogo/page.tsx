'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import Link from 'next/link';
import { Search, ShoppingBag, Tag, Sparkles, X, Instagram, ArrowRight, Filter } from 'lucide-react';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';

export default function CatalogPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const { addToCart, cart, removeFromCart, cartTotal } = useCart();
    const [addedId, setAddedId] = useState<string | null>(null);
    const [cartOpen, setCartOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('*, categories(name), colors(name), sizes(name)')
                    .order('name');
                
                if (error) throw error;
                if (data) {
                    const available = data.filter((p: any) => p.quantity > 0);
                    setProducts(available);
                }
            } catch (error) {
                console.error('Erro ao carregar catálogo:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const categories = ['Todos', ...Array.from(new Set(products.map(p => p.categories?.name || p.category).filter(Boolean)))];

    const filtered = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
        const catName = p.categories?.name || p.category;
        const matchesCategory = selectedCategory === 'Todos' || catName === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleAddToCart = (product: any) => {
        addToCart(product);
        setAddedId(product.id);
        setTimeout(() => setAddedId(null), 1500);
    };

    return (
        <div className="min-h-screen bg-neutral-50 pb-24" style={{ fontFamily: "'Outfit', sans-serif" }}>
            
            {/* Modern Header (Sticky & Glassmorphism) */}
            <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm border-b border-neutral-100">
                <div className="hidden md:block text-center text-[10px] py-1.5 text-white/90 font-bold uppercase tracking-widest" style={{ background: '#4a152b' }}>
                    📦 Peças exclusivas • Entrega para todo o Brasil • Atendimento via WhatsApp
                </div>
                <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img 
                            src="/logo.png" 
                            alt="Renda Café" 
                            className="h-14 w-auto object-contain" 
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <a 
                            href="https://www.instagram.com/rendacafe/" 
                            target="_blank"
                            className="p-2 rounded-full transition-colors text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
                        >
                            <Instagram size={20} />
                        </a>
                        <button
                            onClick={() => setCartOpen(true)}
                            className="relative p-2 rounded-xl transition-all active:scale-95 text-neutral-900 bg-neutral-100 hover:bg-neutral-200"
                        >
                            <ShoppingBag size={22} />
                            {cart.length > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                                    {cart.length}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            {/* Premium Hero Section */}
            <section className="relative pt-32 pb-20 px-4 overflow-hidden" style={{ background: 'linear-gradient(135deg, #4a152b 0%, #701c42 100%)' }}>
                <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                    <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-white rounded-full blur-[100px]" />
                    <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-pink-300 rounded-full blur-[100px]" />
                </div>

                <div className="max-w-2xl mx-auto text-center relative z-10">
                    <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">
                        Elegância em cada <span className="text-pink-300">detalhe</span>.
                    </h1>
                    <p className="text-white/70 text-base md:text-lg mb-8">
                        Descubra nossa coleção exclusiva de lingerie e acessórios.
                    </p>

                    {/* Enhanced Search */}
                    <div className="relative group max-w-lg mx-auto">
                        <div className="absolute inset-0 bg-white/20 blur-xl group-focus-within:bg-white/30 transition-all rounded-full" />
                        <div className="relative flex items-center bg-white rounded-2xl shadow-xl overflow-hidden border border-white/10">
                            <Search className="ml-4 text-neutral-400" size={20} />
                            <input
                                type="text"
                                placeholder="O que você procura hoje?"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-4 text-neutral-900 outline-none text-sm font-medium"
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')} className="mr-4 p-1 text-neutral-400 hover:text-neutral-600">
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Floating Category Bar */}
            <div className="sticky top-[56px] z-40 bg-white/90 backdrop-blur-md border-b border-neutral-100 py-3 shadow-sm">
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
                        <div className="w-12 h-12 rounded-full border-4 border-neutral-200 border-t-pink-800 animate-spin" />
                        <p className="text-neutral-400 font-medium animate-pulse">Tecendo novidades...</p>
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
                            className="mt-6 text-pink-800 font-bold hover:underline"
                        >
                            Ver todos os produtos
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
                        {filtered.map(product => (
                            <div
                                key={product.id}
                                className="group bg-white rounded-3xl overflow-hidden border border-neutral-100 flex flex-col shadow-sm hover:shadow-xl transition-all duration-300"
                            >
                                {/* Image Wrapper */}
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
                                    
                                    {/* Badges */}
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

                                {/* Info */}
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
                                                onClick={() => handleAddToCart(product)}
                                                className={`flex items-center justify-center py-2.5 text-[10px] font-black uppercase rounded-xl active:scale-95 transition-all ${
                                                    addedId === product.id 
                                                    ? 'bg-green-500 text-white' 
                                                    : 'bg-neutral-900 text-white hover:bg-black'
                                                }`}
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

            {/* Improved Cart Drawer */}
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
                                    <p className="text-neutral-400 mt-2 text-sm">Explore nossa coleção e encontre algo especial para você!</p>
                                    <button 
                                        onClick={() => setCartOpen(false)}
                                        className="mt-8 px-8 py-3 bg-neutral-900 text-white rounded-2xl font-bold text-sm"
                                    >
                                        Começar a Comprar
                                    </button>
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
                                            <p className="text-[10px] text-neutral-400 font-bold uppercase mt-1">{item.sizes?.name || item.size || 'UN'}</p>
                                            <p className="text-base font-black text-pink-900 mt-2">R$ {Number(item.sale_price).toFixed(2)}</p>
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
                                        
                                        const text = `✨ *Novo Pedido - Renda Café* ✨%0A%0A${itemsList}%0A%0A💰 *Total: R$ ${cartTotal.toFixed(2)}*%0A%0AOlá! Gostaria de verificar a disponibilidade destas peças! 😊`;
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
            
            {/* CSS to hide scrollbars but keep functionality */}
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

function Trash2({ size, className }: { size: number, className?: string }) {
    return (
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width={size} 
            height={size} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className={className}
        >
            <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>
        </svg>
    );
}
