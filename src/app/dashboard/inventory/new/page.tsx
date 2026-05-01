'use client';

import { ProductForm } from '@/components/inventory/ProductForm';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { supabase } from '@/lib/supabase';

function ProductFormContent() {
    const searchParams = useSearchParams();
    const id = searchParams.get('id');
    const [initialData, setInitialData] = useState(null);
    const [loading, setLoading] = useState(!!id);

    useEffect(() => {
        if (id) {
            fetchProduct();
        }
    }, [id]);

    const fetchProduct = async () => {
        try {
            const { data, error } = await supabase.from('products').select('*').eq('id', id).single();
            if (error) throw error;
            if (data) setInitialData(data);
        } catch (error) {
            console.error('Error fetching product for edit:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-neutral-900">{id ? 'Editar Produto' : 'Cadastrar Produto'}</h1>
                <p className="text-neutral-500">{id ? 'Atualize as informações abaixo.' : 'Preencha as informações abaixo.'}</p>
            </div>

            <ProductForm initialData={initialData} />
        </div>
    );
}

export default function NewProductPage() {
    return (
        <Suspense fallback={<div>Carregando formulário...</div>}>
            <ProductFormContent />
        </Suspense>
    );
}

