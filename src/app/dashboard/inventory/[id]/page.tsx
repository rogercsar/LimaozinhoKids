'use client';
import { ProductForm } from '@/components/inventory/ProductForm';
import { supabase } from '@/lib/supabase';
import { useEffect, useState, use } from 'react';

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProduct = async () => {
            let { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('id', id)
                .single();

            // Mock fallback for demo
            if (error && error.message === 'Using mock data') {
                data = {
                    id: id,
                    name: 'Vestido Florido (Mock)',
                    sale_price: 159.90,
                    stock_quantity: 10,
                    category: 'Roupas',
                    size: 'M',
                    description: 'Produto simulado para demonstração'
                };
                error = null;
            }

            if (!error && data) {
                setProduct(data);
            }
            setLoading(false);
        };

        fetchProduct();
    }, [id]);

    if (loading) return <div>Carregando...</div>;
    if (!product) return <div>Produto não encontrado.</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-neutral-900">Editar Produto</h1>
                <p className="text-neutral-500">Atualize as informações abaixo.</p>
            </div>

            <ProductForm initialData={product} />
        </div>
    );
}
