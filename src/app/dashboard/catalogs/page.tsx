'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Plus, Edit, Trash2, ExternalLink, Image as ImageIcon, ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function CatalogsPage() {
    const [catalogs, setCatalogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCatalogs();
    }, []);

    const fetchCatalogs = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('custom_catalogs')
                .select('*')
                .order('created_at', { ascending: false });
                
            if (error) throw error;
            if (data) setCatalogs(data);
        } catch (error: any) {
            console.error('Error fetching catalogs:', error);
            if (error.code === '42P01') {
                // Table doesn't exist yet
                console.error('Table custom_catalogs not found. Did you run the SQL script?');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este catálogo? O link público deixará de funcionar.')) return;
        try {
            const { error } = await supabase.from('custom_catalogs').delete().eq('id', id);
            if (error) throw error;
            fetchCatalogs();
        } catch (error) {
            console.error('Error deleting catalog:', error);
            alert('Erro ao excluir catálogo.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Catálogos Personalizados</h1>
                    <p className="text-neutral-500">Crie vitrines exclusivas para compartilhar com seus clientes.</p>
                </div>
            <div className="flex items-center gap-2">
                <Link
                    href="/catalogo"
                    target="_blank"
                    className="flex items-center gap-2 bg-white border border-neutral-300 text-neutral-700 px-4 py-2 rounded-md hover:bg-neutral-50 transition-colors"
                >
                    <ShoppingBag size={18} />
                    Catálogo Geral
                </Link>
                <Link
                    href="/dashboard/catalogs/new"
                    className="flex items-center gap-2 bg-neutral-900 text-white px-4 py-2 rounded-md hover:bg-neutral-800 transition-colors"
                >
                    <Plus size={20} />
                    Novo Catálogo
                </Link>
            </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
                </div>
            ) : catalogs.length === 0 ? (
                <div className="bg-white border border-neutral-200 rounded-lg p-12 text-center">
                    <ImageIcon size={48} className="mx-auto text-neutral-300 mb-4" />
                    <h3 className="text-lg font-bold text-neutral-900 mb-2">Nenhum catálogo criado</h3>
                    <p className="text-neutral-500 mb-6 max-w-md mx-auto">Você ainda não tem nenhum catálogo personalizado. Crie o seu primeiro catálogo temático agora mesmo!</p>
                    <Link
                        href="/dashboard/catalogs/new"
                        className="inline-flex items-center gap-2 bg-neutral-900 text-white px-6 py-3 rounded-md hover:bg-neutral-800 transition-colors"
                    >
                        <Plus size={20} />
                        Criar Meu Primeiro Catálogo
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {catalogs.map(catalog => (
                        <div key={catalog.id} className="bg-white border border-neutral-200 rounded-lg overflow-hidden shadow-sm flex flex-col group">
                            <div className="h-32 bg-neutral-100 relative">
                                {catalog.theme_image_url ? (
                                    <img src={catalog.theme_image_url} alt={catalog.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-neutral-300">
                                        <ImageIcon size={32} />
                                    </div>
                                )}
                                <div className="absolute top-2 right-2 flex gap-1">
                                    <Link 
                                        href={`/c/${catalog.slug}`} 
                                        target="_blank"
                                        className="p-1.5 bg-white/90 text-neutral-700 rounded-md hover:bg-white shadow-sm transition-colors"
                                        title="Ver página pública"
                                    >
                                        <ExternalLink size={16} />
                                    </Link>
                                    <Link 
                                        href={`/dashboard/catalogs/${catalog.id}`}
                                        className="p-1.5 bg-white/90 text-blue-600 rounded-md hover:bg-white shadow-sm transition-colors"
                                        title="Editar"
                                    >
                                        <Edit size={16} />
                                    </Link>
                                    <button 
                                        onClick={() => handleDelete(catalog.id)}
                                        className="p-1.5 bg-white/90 text-red-600 rounded-md hover:bg-white shadow-sm transition-colors"
                                        title="Excluir"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                            <div className="p-4 flex-1 flex flex-col">
                                <h3 className="font-bold text-lg text-neutral-900 line-clamp-1">{catalog.name}</h3>
                                <div className="text-xs text-neutral-500 mb-3 font-mono bg-neutral-50 p-1.5 rounded inline-flex items-center w-max mt-1">
                                    /c/{catalog.slug}
                                </div>
                                <p className="text-sm text-neutral-600 line-clamp-2 mb-4 flex-1">
                                    {catalog.description || 'Sem descrição.'}
                                </p>
                                <div className="text-xs font-medium text-neutral-500 pt-3 border-t border-neutral-100">
                                    {catalog.product_ids?.length || 0} produtos selecionados
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
