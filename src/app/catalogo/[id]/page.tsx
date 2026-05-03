'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import { ArrowLeft, Share2, ShoppingCart, CheckCircle2 } from 'lucide-react';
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
        <div className="min-h-screen flex items-center justify-center bg-neutral-50">
            <div className="animate-pulse flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin"></div>
                <p className="mt-4 text-neutral-500 font-medium">Carregando detalhes...</p>
            </div>
        </div>
    );

    if (!product) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-50 p-4">
            <h2 className="text-2xl font-bold text-neutral-900">Produto não encontrado</h2>
            <Link href="/catalogo" className="mt-4 text-blue-600 hover:underline flex items-center gap-2">
                <ArrowLeft size={20} /> Voltar ao catálogo
            </Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-neutral-50 pb-12">
            <div className="max-w-5xl mx-auto px-4 pt-6">
                <Link href="/catalogo" className="inline-flex items-center gap-2 text-neutral-500 hover:text-neutral-900 transition-colors mb-6 group">
                    <div className="p-2 bg-white rounded-full shadow-sm group-hover:shadow-md transition-all">
                        <ArrowLeft size={20} />
                    </div>
                    <span className="font-medium">Voltar ao Catálogo</span>
                </Link>

                <div className="bg-white rounded-3xl shadow-xl shadow-neutral-200/50 overflow-hidden border border-neutral-100">
                    <div className="grid md:grid-cols-2">
                        {/* Image Section */}
                        <div className="flex flex-col bg-neutral-100 p-4 gap-2">
                            <div className="relative aspect-square md:aspect-auto bg-white rounded-2xl flex items-center justify-center group overflow-hidden shadow-sm flex-1">
                                {mainImage ? (
                                    <img 
                                        src={mainImage} 
                                        alt={product.name} 
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center opacity-20">
                                        <ShoppingCart size={80} />
                                        <span className="mt-4 font-bold tracking-widest uppercase">Sem Foto</span>
                                    </div>
                                )}
                                {(product.categories?.name || product.category) && (
                                    <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-neutral-800 shadow-sm">
                                        {product.categories?.name || product.category}
                                    </span>
                                )}
                            </div>
                            
                            {/* Extra Images Gallery */}
                            {([product.image_url, product.image_url_2, product.image_url_3].filter(Boolean).length > 1) && (
                                <div className="grid grid-cols-2 gap-2 h-32 md:h-40 shrink-0">
                                    {[product.image_url, product.image_url_2, product.image_url_3]
                                        .filter(Boolean)
                                        .filter(img => img !== mainImage)
                                        .map((imgUrl, idx) => (
                                            <button 
                                                key={idx}
                                                onClick={() => setMainImage(imgUrl)}
                                                className="bg-white rounded-xl overflow-hidden shadow-sm hover:ring-2 hover:ring-neutral-900 transition-all group"
                                            >
                                                <img src={imgUrl} alt={`${product.name} variação`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                                            </button>
                                        ))}
                                </div>
                            )}
                        </div>

                        {/* Info Section */}
                        <div className="p-8 md:p-12 flex flex-col">
                            <div className="mb-8">
                                <div className="flex justify-between items-start">
                                    <h1 className="text-3xl md:text-4xl font-black text-neutral-900 tracking-tight leading-tight">
                                        {product.name}
                                    </h1>
                                    <button className="p-3 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-50 rounded-full transition-all">
                                        <Share2 size={24} />
                                    </button>
                                </div>
                                <div className="mt-4 flex items-center gap-4">
                                    <span className="text-3xl font-bold text-neutral-900">R$ {product.sale_price}</span>
                                    {product.quantity > 0 ? (
                                        <span className="text-sm font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                            Em estoque ({product.quantity})
                                        </span>
                                    ) : (
                                        <span className="text-sm font-medium text-red-600 bg-red-50 px-3 py-1 rounded-full">
                                            Esgotado
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex-1 space-y-8">
                                <div>
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400 mb-3">Descrição</h3>
                                    <p className="text-neutral-600 leading-relaxed text-lg">
                                        {product.description || 'Este produto premium foi selecionado especialmente para você. Qualidade garantida e design exclusivo.'}
                                    </p>
                                </div>

                                {(product.sizes?.name || product.size) && (
                                    <div>
                                        <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400 mb-3">Tamanho Disponível</h3>
                                        <div className="w-12 h-12 rounded-xl border-2 border-neutral-900 flex items-center justify-center font-bold text-neutral-900 shadow-sm shadow-neutral-100">
                                            {product.sizes?.name || product.size}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mt-12 flex gap-4">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={product.quantity <= 0}
                                    className={`flex-1 relative overflow-hidden group flex items-center justify-center gap-3 font-bold py-5 rounded-2xl transition-all duration-300 ${
                                        added 
                                        ? 'bg-green-600 text-white shadow-lg shadow-green-200' 
                                        : product.quantity <= 0
                                            ? 'bg-neutral-200 text-neutral-400 cursor-not-allowed'
                                            : 'bg-neutral-900 text-white hover:bg-black hover:shadow-2xl hover:shadow-neutral-300 active:scale-95'
                                    }`}
                                >
                                    {added ? (
                                        <>
                                            <CheckCircle2 size={24} className="animate-bounce" />
                                            Adicionado!
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart size={24} />
                                            Adicionar ao Carrinho
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <FloatingWhatsApp />
        </div>
    );
}
