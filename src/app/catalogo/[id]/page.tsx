'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import { ArrowLeft, Share2, ShoppingBag, CheckCircle2, ShoppingCart, Star } from 'lucide-react';
import Link from 'next/link';
import FloatingWhatsApp from '@/components/catalogo/FloatingWhatsApp';

export default function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params);
    const [product, setProduct] = useState<any>(null);
    const [mainImage, setMainImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [added, setAdded] = useState(false);
    const { addToCart } = useCart();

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

    return (
        <div className="min-h-screen bg-white pb-32" style={{ fontFamily: "'Outfit', sans-serif" }}>
            {/* Mobile Header (Floating) */}
            <div className="fixed top-6 left-4 right-4 z-50 flex justify-between items-center pointer-events-none">
                <Link 
                    href="/catalogo" 
                    className="p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl shadow-black/5 pointer-events-auto active:scale-90 transition-transform"
                >
                    <ArrowLeft size={22} className="text-neutral-900" />
                </Link>
                <button className="p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl shadow-black/5 pointer-events-auto active:scale-90 transition-transform">
                    <Share2 size={22} className="text-neutral-900" />
                </button>
            </div>

            <main className="max-w-5xl mx-auto">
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
                                                mainImage === imgUrl ? 'border-pink-800 scale-95 shadow-lg' : 'border-transparent opacity-60'
                                            }`}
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
                            <span className="text-4xl font-black text-pink-900">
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
                                        : 'bg-neutral-900 text-white hover:bg-black hover:shadow-2xl hover:shadow-neutral-300 active:scale-95'
                                }`}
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
                            : 'bg-neutral-900 text-white shadow-2xl shadow-neutral-300'
                    }`}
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
