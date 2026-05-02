'use client';
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import Link from 'next/link';
import { Image as ImageIcon } from 'lucide-react';

export default function CustomCatalogView({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = React.use(params);
    const [catalog, setCatalog] = useState<any>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { addToCart } = useCart();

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
                        .select('*')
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
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
        </div>
    );

    if (error) return (
        <div className="max-w-5xl mx-auto px-4 py-24 text-center">
            <h1 className="text-3xl font-bold text-neutral-900 mb-4">Poxa vida...</h1>
            <p className="text-neutral-500 mb-8">{error}</p>
            <Link href="/catalogo" className="text-blue-600 hover:underline">Ir para o catálogo geral</Link>
        </div>
    );

    return (
        <div className="flex flex-col">
            {/* Header / Logo */}
            <header className="bg-white px-4 py-3 border-b border-neutral-100 flex justify-center sticky top-0 z-50 shadow-sm">
                <img src="/logo.png" alt="Renda Café Logo" className="h-10 object-contain" />
            </header>

            {/* Banner Section */}
            <div className="w-full relative bg-neutral-900 h-64 md:h-80 lg:h-96">
                {catalog.theme_image_url ? (
                    <img 
                        src={catalog.theme_image_url} 
                        alt={catalog.name} 
                        className="w-full h-full object-cover opacity-60"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center opacity-20">
                        <ImageIcon size={100} className="text-white" />
                    </div>
                )}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 drop-shadow-md">
                        {catalog.name}
                    </h1>
                    {catalog.description && (
                        <p className="text-lg md:text-xl text-neutral-200 max-w-2xl drop-shadow-md">
                            {catalog.description}
                        </p>
                    )}
                </div>
            </div>

            {/* Products Grid */}
            <div className="max-w-5xl w-full mx-auto px-4 py-12">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-neutral-900">Nossa Seleção</h2>
                    <span className="text-neutral-500 text-sm">{products.length} peças disponíveis</span>
                </div>

                {products.length === 0 ? (
                    <div className="text-center py-12 text-neutral-500">
                        Nenhum produto disponível nesta vitrine no momento.
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {products.map(product => (
                            <div key={product.id} className="bg-white rounded-lg shadow-sm overflow-hidden border border-neutral-100 group flex flex-col hover:border-neutral-300 transition-colors">
                                <Link href={`/catalogo/${product.id}`} className="block relative">
                                    <div className="h-56 bg-neutral-50 flex items-center justify-center text-neutral-300 relative overflow-hidden">
                                        {product.image_url ? (
                                            <img 
                                                src={product.image_url} 
                                                alt={product.name} 
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <span className="text-xs uppercase tracking-widest font-bold opacity-30">Sem Foto</span>
                                        )}
                                    </div>
                                </Link>

                                <div className="p-4 flex flex-col flex-1">
                                    <Link href={`/catalogo/${product.id}`} className="block">
                                        <h3 className="font-medium text-neutral-900 line-clamp-1 hover:underline">{product.name}</h3>
                                    </Link>
                                    <p className="text-sm text-neutral-500 mb-2">{product.category}</p>
                                    <div className="mt-auto flex flex-col gap-3">
                                        <span className="font-bold text-lg text-neutral-900">R$ {product.sale_price}</span>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Link 
                                                href={`/catalogo/${product.id}`}
                                                className="text-center bg-neutral-100 text-neutral-900 text-xs px-3 py-2 rounded-md hover:bg-neutral-200 transition-colors font-medium"
                                            >
                                                Detalhes
                                            </Link>
                                            <button
                                                onClick={() => addToCart(product)}
                                                className="bg-neutral-900 text-white text-xs px-3 py-2 rounded-md hover:bg-neutral-800 transition-colors font-medium"
                                            >
                                                Comprar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
