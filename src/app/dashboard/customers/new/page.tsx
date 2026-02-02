'use client';

import { CustomerForm } from '@/components/customers/CustomerForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function NewCustomerPage() {
    const router = useRouter();

    return (
        <div className="max-w-2xl mx-auto">
            <div className="mb-6 flex items-center gap-4">
                <Link
                    href="/dashboard/customers"
                    className="p-2 hover:bg-neutral-100 rounded-full transition-colors"
                >
                    <ArrowLeft size={20} className="text-neutral-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Novo Cliente</h1>
                    <p className="text-neutral-500">Cadastre um novo cliente no sistema.</p>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
                <CustomerForm onSuccess={() => router.push('/dashboard/customers')} />
            </div>
        </div>
    );
}
