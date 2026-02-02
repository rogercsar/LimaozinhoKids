'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/components/providers/CartProvider';
import { ArrowLeft, Share2 } from 'lucide-react';
import Link from 'next/link';

export default function ProductDetailsPage({ params }: { params: { id: string } }) {
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            try {
                const { data, error } = await supabase.from('products').select('*').eq('id', params.id).single();
                if (error) throw error;
                setProduct(data);
            } catch (error) {
                console.error('Error fetching product details, using fallback:', error);
                // Mock fallback based on ID or generic
                setProduct({
                    id: params.id,
                    name: 'Produto Detalhado (Mock)',
                    category: 'Categoria Exemplo',
                    sale_price: 199.90,
                    description: 'Esta é uma descrição detalhada do produto. Tecido de alta qualidade, acabamento premium.',
                    sizes: ['P', 'M', 'G']
                });
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [params.id]);

    if (loading) return <div className="p-8 text-center">Carregando detalhes...</div>;
    if (!product) return <div className="p-8 text-center">Produto não encontrado.</div>;

    return (
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
            <div className="p-4 border-b border-neutral-100 flex items-center gap-4">
                <Link href="/catalog" className="text-neutral-500 hover:text-neutral-900">
                    <ArrowLeft size={24} />
                </Link>
                <h1 className="text-lg font-bold text-neutral-900">Detalhes do Produto</h1>
            </div>

            <div className="grid md:grid-cols-2 gap-8 p-6 md:p-8">
                {/* Image Section */}
                <div className="bg-neutral-100 rounded-lg aspect-square flex items-center justify-center text-neutral-300 text-xl font-medium">
                    Foto do Produto
                </div>

                {/* Info Section */}
                <div className="flex flex-col space-y-6">
                    <div>
                        <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">{product.category}</span>
                        <h1 className="text-3xl font-bold text-neutral-900 mt-2">{product.name}</h1>
                        <p className="text-2xl font-bold text-neutral-900 mt-2">R$ {product.sale_price}</p>
                    </div>

                    <div className="prose text-neutral-600">
                        <p>{product.description || 'Sem descrição cadastrada.'}</p>
                    </div>

                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-neutral-700">Tamanhos Disponíveis</label>
                        <div className="flex gap-2">
                            {['P', 'M', 'G', 'GG'].map(size => (
                                <button key={size} className="w-10 h-10 rounded-md border border-neutral-200 flex items-center justify-center hover:border-neutral-900 hover:bg-neutral-50 transition-colors">
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-auto pt-6 flex gap-4">
                        <button
                            onClick={() => addToCart(product)}
                            className="flex-1 bg-neutral-900 text-white font-bold py-3 rounded-lg hover:bg-neutral-800 transition-colors"
                        >
                            Adicionar ao Carrinho
                        </button>
                        <button className="p-3 border border-neutral-200 rounded-lg hover:bg-neutral-50 text-neutral-600">
                            <Share2 size={24} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
