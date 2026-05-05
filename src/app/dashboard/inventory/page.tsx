'use client';
import { ProductList } from '@/components/inventory/ProductList';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';

export default function InventoryPage() {
    const { hasPermission } = useAuth();

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Estoque</h1>
                    <p className="text-neutral-500">Gerencie seus produtos, preços e quantidades.</p>
                </div>
                <div className="flex w-full sm:w-auto gap-2">
                    <Link href="/catalogo" target="_blank" className="flex items-center gap-2 bg-white border border-neutral-300 text-neutral-900 px-4 py-2 rounded-md hover:bg-neutral-50 transition-colors w-full sm:w-auto justify-center">
                        Catálogo Online
                    </Link>
                    {hasPermission('products', 'can_create') && (
                        <Link href="/dashboard/inventory/new" className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800 transition-colors w-full sm:w-auto justify-center">
                            <Plus size={20} />
                            Novo Produto
                        </Link>
                    )}
                </div>
            </div>

            <ProductList />
        </div>
    );
}
