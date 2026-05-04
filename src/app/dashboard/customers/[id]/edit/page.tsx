'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { CustomerForm } from '@/components/customers/CustomerForm';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function EditCustomerPage() {
    const params = useParams();
    const router = useRouter();
    const [customer, setCustomer] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            fetchCustomer();
        }
    }, [params.id]);

    const fetchCustomer = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('customers')
                .select('*')
                .eq('id', params.id)
                .single();

            if (error) throw error;
            setCustomer(data);
        } catch (error) {
            console.error('Error fetching customer:', error);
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

    if (!customer) {
        return (
            <div className="text-center py-20">
                <p className="text-neutral-500 text-lg">Cliente não encontrado.</p>
                <Link href="/dashboard/customers" className="mt-4 text-blue-600 hover:underline">Voltar</Link>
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
                    <h1 className="text-2xl font-bold text-neutral-900">Editar Cliente</h1>
                    <p className="text-neutral-500">Atualize as informações de {customer.name}.</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
                <CustomerForm 
                    initialData={customer} 
                    onSuccess={() => router.push(`/dashboard/customers/${params.id}`)} 
                />
            </div>
        </div>
    );
}
