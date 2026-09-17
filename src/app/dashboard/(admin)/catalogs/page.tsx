'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Plus, Edit, Trash2, ExternalLink, Image as ImageIcon, ShoppingBag, Link as LinkIcon, Calendar, Check, Copy } from 'lucide-react';
import Link from 'next/link';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function CatalogsPage() {
    const { confirm, toast } = useFeedback();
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
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        const ok = await confirm({
            title: 'Excluir Catálogo',
            message: 'Tem certeza que deseja excluir este catálogo? O link público deixará de funcionar imediatamente.',
            confirmText: 'Sim, excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (!ok) return;

        try {
            const { error } = await supabase.from('custom_catalogs').delete().eq('id', id);
            if (error) throw error;
            toast.success('Catálogo excluído com sucesso!');
            fetchCatalogs();
        } catch (error: any) {
            console.error('Error deleting catalog:', error);
            toast.error('Erro ao excluir catálogo: ' + error.message);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const [copiedId, setCopiedId] = useState<string | null>(null);
    const copyToClipboard = (slug: string, id: string) => {
        const url = `${window.location.origin}/c/${slug}`;
        navigator.clipboard.writeText(url);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-neutral-900 tracking-tight">Vitrines Personalizadas</h1>
                    <p className="text-neutral-500 mt-1">Crie e gerencie links exclusivos para seus clientes premium.</p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <Link
                        href="/catalogo"
                        target="_blank"
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white border border-neutral-200 text-neutral-700 px-5 py-2.5 rounded-2xl hover:bg-neutral-50 hover:border-neutral-900 transition-all font-bold text-sm shadow-sm"
                    >
                        <ShoppingBag size={18} />
                        Ver Loja Geral
                    </Link>
                    <Link
                        href="/dashboard/catalogs/new"
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-neutral-900 text-white px-5 py-2.5 rounded-2xl hover:bg-black transition-all font-bold text-sm shadow-lg shadow-neutral-200 active:scale-95"
                    >
                        <Plus size={20} />
                        Nova Vitrine
                    </Link>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-white border border-neutral-100 rounded-3xl h-64 animate-pulse" />
                    ))}
                </div>
            ) : catalogs.length === 0 ? (
                <div className="bg-white border border-neutral-100 rounded-[40px] p-16 text-center shadow-sm">
                    <div className="w-24 h-24 bg-neutral-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <LinkIcon size={40} className="text-neutral-200" />
                    </div>
                    <h3 className="text-2xl font-black text-neutral-900 mb-2">Sua prateleira está vazia</h3>
                    <p className="text-neutral-500 mb-10 max-w-md mx-auto">Vitrines personalizadas são ótimas para grupos de WhatsApp ou clientes específicos.</p>
                    <Link
                        href="/dashboard/catalogs/new"
                        className="inline-flex items-center gap-2 bg-neutral-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-neutral-200"
                    >
                        <Plus size={20} />
                        Criar Primeira Vitrine
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {catalogs.map(catalog => (
                        <div key={catalog.id} className="group bg-white border border-neutral-100 rounded-[32px] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 flex flex-col border-b-4 border-b-neutral-900/5 hover:border-b-pink-800/20">
                            <div className="h-40 bg-neutral-50 relative overflow-hidden">
                                {catalog.theme_image_url ? (
                                    <img src={catalog.theme_image_url} alt={catalog.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-neutral-200 bg-gradient-to-br from-neutral-50 to-neutral-100">
                                        <ImageIcon size={48} strokeWidth={1} />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <Link 
                                        href={`/c/${catalog.slug}`} 
                                        target="_blank"
                                        className="p-3 bg-white text-neutral-900 rounded-2xl hover:scale-110 transition-transform shadow-xl"
                                        title="Ver página pública"
                                    >
                                        <ExternalLink size={20} />
                                    </Link>
                                    <Link 
                                        href={`/dashboard/catalogs/${catalog.id}`}
                                        className="p-3 bg-white text-blue-600 rounded-2xl hover:scale-110 transition-transform shadow-xl"
                                        title="Editar"
                                    >
                                        <Edit size={20} />
                                    </Link>
                                    <button 
                                        onClick={() => handleDelete(catalog.id)}
                                        className="p-3 bg-white text-red-600 rounded-2xl hover:scale-110 transition-transform shadow-xl"
                                        title="Excluir"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                                <div className="absolute top-4 left-4">
                                    <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                                        {catalog.product_ids?.length || 0} Itens
                                    </span>
                                </div>
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex items-center gap-2 text-[10px] font-black text-neutral-400 uppercase tracking-widest mb-2">
                                    <Calendar size={12} />
                                    {formatDate(catalog.created_at)}
                                </div>
                                <h3 className="font-black text-xl text-neutral-900 line-clamp-1 mb-2 group-hover:text-pink-900 transition-colors">{catalog.name}</h3>
                                <div className="flex items-center gap-1.5 text-[11px] font-bold text-pink-800 bg-pink-50 px-2.5 py-1 rounded-lg w-max mb-4">
                                    <LinkIcon size={12} />
                                    limaozinhokids.com.br/c/{catalog.slug}
                                </div>
                                <p className="text-sm text-neutral-500 line-clamp-2 mb-6 flex-1 leading-relaxed">
                                    {catalog.description || 'Nenhuma descrição informada para esta vitrine.'}
                                </p>
                                <div className="flex items-center justify-between pt-6 border-t border-neutral-50 gap-2">
                                    <div className="flex items-center gap-2">
                                        <Link 
                                            href={`/dashboard/catalogs/${catalog.id}`}
                                            className="p-2.5 bg-neutral-50 text-neutral-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                            title="Editar"
                                        >
                                            <Edit size={18} />
                                        </Link>
                                        <button 
                                            onClick={() => copyToClipboard(catalog.slug, catalog.id)}
                                            className={`p-2.5 rounded-xl transition-all flex items-center gap-2 ${
                                                copiedId === catalog.id 
                                                ? 'bg-green-500 text-white shadow-lg shadow-green-100' 
                                                : 'bg-neutral-50 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100'
                                            }`}
                                            title="Copiar Link"
                                        >
                                            {copiedId === catalog.id ? <Check size={18} /> : <Copy size={18} />}
                                            {copiedId === catalog.id && <span className="text-[10px] font-black uppercase">Copiado!</span>}
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(catalog.id)}
                                            className="p-2.5 bg-neutral-50 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                            title="Excluir"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                    <Link 
                                        href={`/c/${catalog.slug}`}
                                        target="_blank"
                                        className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all shadow-lg shadow-neutral-200"
                                    >
                                        Acessar
                                        <ExternalLink size={14} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
