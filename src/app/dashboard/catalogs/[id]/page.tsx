'use client';
import React, { useState, useEffect } from 'react';
import { CatalogForm } from '@/components/catalogs/CatalogForm';
import { supabase } from '@/lib/supabase';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function EditCatalogPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params);
    const [catalog, setCatalog] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCatalog = async () => {
            const { data } = await supabase
                .from('custom_catalogs')
                .select('*')
                .eq('id', id)
                .single();
            if (data) setCatalog(data);
            setLoading(false);
        };
        fetchCatalog();
    }, [params.id]);

    if (loading) return <div className="p-12 text-center text-neutral-500">Carregando catálogo...</div>;
    if (!catalog) return <div className="p-12 text-center text-red-500">Catálogo não encontrado.</div>;

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/catalogs" className="p-2 hover:bg-neutral-200 rounded-full transition-colors text-neutral-600">
                    <ArrowLeft size={24} />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Editar Catálogo: {catalog.name}</h1>
                    <p className="text-neutral-500">Atualize a vitrine ou altere os produtos exibidos.</p>
                </div>
            </div>

            <CatalogForm initialData={catalog} />
        </div>
    );
}
