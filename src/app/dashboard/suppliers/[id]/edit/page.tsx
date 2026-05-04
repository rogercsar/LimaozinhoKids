'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { SupplierForm } from '@/components/suppliers/SupplierForm';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function EditSupplierPage() {
    const params = useParams();
    const router = useRouter();
    const [supplier, setSupplier] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            fetchSupplier();
        }
    }, [params.id]);

    const fetchSupplier = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('suppliers')
                .select('*')
                .eq('id', params.id)
                .single();

            if (error) throw error;
            setSupplier(data);
        } catch (error) {
            console.error('Error fetching supplier:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="animate-spin h-8 w-8 text-neutral-900" />
            </div>
        );
    }

    if (!supplier) {
        return (
            <div className="text-center py-20">
                <p className="text-neutral-500 text-lg">Fornecedor não encontrado.</p>
                <Link href="/dashboard/suppliers" className="mt-4 text-blue-600 hover:underline">Voltar</Link>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-6 flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
                >
                    <ArrowLeft size={20} className="text-neutral-600" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Editar Fornecedor</h1>
                    <p className="text-neutral-500">Atualize as informações de {supplier.name}.</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
                <SupplierForm 
                    initialData={supplier} 
                    onSuccess={() => router.push(`/dashboard/suppliers/${params.id}`)} 
                />
            </div>
        </div>
    );
}
