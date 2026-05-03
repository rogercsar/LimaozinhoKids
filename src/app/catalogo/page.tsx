'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import Link from 'next/link';
import { Search, ShoppingBag, Tag, Sparkles, X, Instagram } from 'lucide-react';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';

export default function CatalogPage() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const { addToCart, cart, removeFromCart, cartTotal } = useCart();
    const [addedId, setAddedId] = useState<string | null>(null);
    const [cartOpen, setCartOpen] = useState(false);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                console.log('Catálogo: Iniciando busca de produtos...');
                const { data, error } = await supabase
                    .from('products')
                    .select('*, categories(name), colors(name), sizes(name)')
                    .order('name');
                
                if (error) {
                    console.error('Catálogo: Erro do Supabase:', error);
                    throw error;
                }
                
                console.log('Catálogo: Dados brutos recebidos:', data);
                
                if (data) {
                    const available = data.filter((p: any) => p.quantity > 0);
                    console.log('Catálogo: Produtos filtrados (estoque > 0):', available.length);
                    setProducts(available);
                }
            } catch (error) {
                console.error('Catálogo: Erro catastrófico:', error);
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
        <div className="min-h-screen" style={{ fontFamily: "'Inter', sans-serif" }}>

            {/* Hero Banner */}
            <div className="relative w-full overflow-hidden" style={{ background: 'linear-gradient(135deg, #5c1a35 0%, #8b2252 50%, #c0537a 100%)', minHeight: '340px' }}>
                {/* Decorative circles */}
                <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10" style={{ background: 'white' }} />
                <div className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full opacity-10" style={{ background: 'white' }} />

                {/* Top-right action icons */}
                <div className="absolute top-4 right-4 flex items-center gap-1 z-10">
                    <a
                        href="https://www.instagram.com/rendacafe/"
                        target="_blank"
                        rel="noreferrer"
                        title="Instagram"
                        className="p-2 rounded-full transition-colors text-white/80 hover:text-white hover:bg-white/20"
                    >
                        <Instagram size={20} />
                    </a>
                    <a
                        href="https://wa.me/5565999086582"
                        target="_blank"
                        rel="noreferrer"
                        title="WhatsApp"
                        className="p-2 rounded-full transition-colors text-white/80 hover:text-white hover:bg-white/20"
                    >
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    </a>
                    <button
                        onClick={() => setCartOpen(true)}
                        className="relative p-2 rounded-full transition-colors text-white/80 hover:text-white hover:bg-white/20"
                    >
                        <ShoppingBag size={22} />
                        {cart.length > 0 && (
                            <span className="absolute -top-1 -right-1 bg-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center" style={{ color: '#8b2252' }}>
                                {cart.length}
                            </span>
                        )}
                    </button>
                </div>

                <div className="relative max-w-5xl mx-auto px-4 py-16 flex flex-col items-center text-center">
                    <img src="/logo.png" alt="Renda Café" className="h-28 object-contain mb-6 drop-shadow-2xl" />
                    <p className="text-white/80 text-lg md:text-xl max-w-xl leading-relaxed mb-8">
                        Lingerie e feminices com elegância e delicadeza
                    </p>

                    {/* Search Bar */}
                    <div className="relative w-full max-w-lg">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={20} />
                        <input
                            type="text"
                            placeholder="Buscar produto..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-neutral-900 bg-white shadow-2xl outline-none text-sm font-medium placeholder:text-neutral-400 focus:ring-4 focus:ring-white/30"
                        />
                        {searchTerm && (
                            <button onClick={() => setSearchTerm('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600">
                                <X size={16} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Stats Bar */}
            <div className="bg-white border-b border-neutral-100 shadow-sm">
                <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-2 text-neutral-500">
                        <Tag size={14} />
                        <span><strong className="text-neutral-900">{filtered.length}</strong> peças disponíveis</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-500">
                        <Sparkles size={14} className="text-amber-500" />
                        <span>Envio via WhatsApp</span>
                    </div>
                </div>
            </div>

            {/* Category Pills */}
            <div className="bg-white sticky top-[73px] z-10 border-b border-neutral-100">
                <div className="max-w-5xl mx-auto px-4 py-3 overflow-x-auto">
                    <div className="flex gap-2 w-max">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                                    selectedCategory === cat
                                        ? 'text-white shadow-md'
                                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                                }`}
                                style={selectedCategory === cat ? { background: 'linear-gradient(135deg, #5c1a35, #8b2252)' } : {}}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Products Grid */}
            <div className="max-w-5xl mx-auto px-4 py-10">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-4">
                        <div className="w-10 h-10 rounded-full border-4 border-neutral-200 border-t-transparent animate-spin" style={{ borderTopColor: '#8b2252' }} />
                        <p className="text-neutral-400 text-sm">Carregando produtos...</p>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-24">
                        <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-4">
                            <ShoppingBag size={28} className="text-neutral-300" />
                        </div>
                        <h3 className="text-lg font-bold text-neutral-700 mb-1">Nenhuma peça encontrada</h3>
                        <p className="text-neutral-400 text-sm">Tente outro filtro ou busca</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {filtered.map(product => (
                            <div
                                key={product.id}
                                className="bg-white rounded-2xl overflow-hidden border border-neutral-100 group flex flex-col hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5"
                            >
                                {/* Product Image */}
                                <Link href={`/catalogo/${product.id}`} className="block relative overflow-hidden">
                                    <div className="h-52 bg-neutral-50 flex items-center justify-center relative">
                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center gap-2 text-neutral-300">
                                                <ShoppingBag size={28} />
                                                <span className="text-xs font-medium uppercase tracking-widest">Sem foto</span>
                                            </div>
                                        )}
                                        {/* Category badge */}
                                        {(product.categories?.name || product.category) && (
                                            <div className="absolute top-2 left-2">
                                                <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full text-white" style={{ background: 'rgba(92,26,53,0.85)', backdropFilter: 'blur(4px)' }}>
                                                    {product.categories?.name || product.category}
                                                </span>
                                            </div>
                                        )}
                                        {/* Low stock warning */}
                                        {product.quantity > 0 && product.quantity <= 3 && (
                                            <div className="absolute top-2 right-2">
                                                <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-500 text-white">
                                                    Último{product.quantity > 1 ? 's' : ''}!
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </Link>

                                {/* Product Info */}
                                <div className="p-3 flex flex-col flex-1">
                                    <Link href={`/catalogo/${product.id}`}>
                                        <h3 className="font-semibold text-neutral-900 text-sm leading-tight line-clamp-2 hover:underline mb-1">{product.name}</h3>
                                    </Link>
                                    {(product.sizes?.name || product.size) && (
                                        <p className="text-xs text-neutral-400 mb-2">Tamanho: {product.sizes?.name || product.size}</p>
                                    )}
                                    <div className="mt-auto pt-2">
                                        <p className="text-lg font-bold mb-2" style={{ color: '#5c1a35' }}>
                                            R$ {Number(product.sale_price).toFixed(2)}
                                        </p>
                                        <button
                                            onClick={() => handleAddToCart(product)}
                                            className="w-full py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5"
                                            style={addedId === product.id
                                                ? { background: '#16a34a', color: 'white' }
                                                : { background: 'linear-gradient(135deg, #5c1a35, #8b2252)', color: 'white' }
                                            }
                                        >
                                            {addedId === product.id ? (
                                                <>✓ Adicionado!</>
                                            ) : (
                                                <><ShoppingBag size={13} /> Adicionar ao Carrinho</>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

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
                                <div className="flex flex-col items-center justify-center h-full text-neutral-400 gap-3 py-16">
                                    <ShoppingBag size={40} className="opacity-30" />
                                    <p className="text-sm">Seu carrinho está vazio</p>
                                </div>
                            ) : (
                                cart.map((item: any) => (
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
                                            <X size={15} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="p-4 border-t border-neutral-100 space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-neutral-500 text-sm">{cart.length} {cart.length === 1 ? 'item' : 'itens'}</span>
                                    <span className="font-bold text-lg text-neutral-900">R$ {cartTotal.toFixed(2)}</span>
                                </div>
                                <button
                                    onClick={() => {
                                        const itemsList = cart.map((p: any) => `- ${p.name} (R$ ${Number(p.sale_price).toFixed(2)})`).join('%0A');
                                        const text = `Olá! Gostaria de fazer um pedido:%0A%0A${itemsList}%0A%0ATotal estimado: R$ ${cartTotal.toFixed(2)}%0A%0APor favor, me confirme disponibilidade! 😊`;
                                        window.open(`https://wa.me/5565999086582?text=${text}`, '_blank');
                                    }}
                                    className="w-full text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg"
                                    style={{ background: '#16a34a' }}
                                >
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> Pedir via WhatsApp
                                </button>
                                <p className="text-center text-xs text-neutral-400">Você será redirecionada para o WhatsApp</p>
                            </div>
                        )}
                    </div>
                </>
            )}
            <FloatingWhatsApp />
        </div>
    );
}
