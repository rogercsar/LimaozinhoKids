'use client';
import { CatalogForm } from '@/components/catalogs/CatalogForm';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewCatalogPage() {
    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/catalogs" className="p-2 hover:bg-neutral-200 rounded-full transition-colors text-neutral-600">
                    <ArrowLeft size={24} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Novo Catálogo Temático</h1>
                    <p className="text-neutral-500">Crie uma vitrine personalizada e escolha quais produtos exibir.</p>
                </div>
            </div>

            <CatalogForm />
        </div>
    );
}
