'use client';

import { ProductForm } from '@/components/inventory/ProductForm';
import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Tag } from 'lucide-react';

function ProductFormContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const id = searchParams.get('id');
    const duplicateId = searchParams.get('duplicateId');
    const [initialData, setInitialData] = useState<any>(null);
    const [loading, setLoading] = useState(!!(id || duplicateId));


    useEffect(() => {
        if (id) {
            fetchProduct(id, false);
        } else if (duplicateId) {
            fetchProduct(duplicateId, true);
        }
    }, [id, duplicateId]);

    const fetchProduct = async (productId: string, isDuplicate: boolean) => {
        try {
            const { data, error } = await supabase.from('products').select('*').eq('id', productId).single();
            if (error) throw error;
            if (data) {
                if (isDuplicate) {
                    // Remove original ID and Barcode to treat as new product
                    const { id, barcode, ...rest } = data;
                    setInitialData({
                        ...rest,
                        barcode: '',
                        name: `${data.name} (Cópia)`
                    });
                } else {
                    setInitialData(data);
                }
            }
        } catch (error) {
            console.error('Error fetching product:', error);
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
        <div className="space-y-6 max-w-5xl mx-auto pb-20">
            {/* Standardized Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                        <ArrowLeft size={24} className="text-neutral-600" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 text-sm text-neutral-500 mb-1">
                            <Tag size={14} /> {initialData?.category || 'Inventário'}
                        </div>
                        <h1 className="text-2xl font-bold text-neutral-900">
                            {id ? 'Editar Produto' : 'Cadastrar Produto'}
                        </h1>
                    </div>
                </div>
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

