'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { 
    ArrowLeft, Truck, Building2, Phone, Mail, 
    MessageCircle, MapPin, Package, Edit, Trash2,
    Calendar, Tag, Globe, User
} from 'lucide-react';
import Link from 'next/link';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function SupplierDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { confirm, toast } = useFeedback();
    const [supplier, setSupplier] = useState<any>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            fetchSupplierDetails();
        }
    }, [params.id]);

    const fetchSupplierDetails = async () => {
        setLoading(true);
        try {
            // 1. Fetch Supplier Info
            const { data: supplierData, error: supplierError } = await supabase
                .from('suppliers')
                .select('*')
                .eq('id', params.id)
                .single();

            if (supplierError) throw supplierError;
            setSupplier(supplierData);

            // 2. Fetch Related Products
            const { data: productsData, error: productsError } = await supabase
                .from('products')
                .select('*')
                .eq('supplier_id', params.id);

            if (productsError) throw productsError;
            setProducts(productsData || []);

        } catch (error) {
            console.error('Error fetching details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        const ok = await confirm({
            title: 'Excluir Fornecedor',
            message: 'Tem certeza que deseja excluir este fornecedor? Esta ação não pode ser desfeita.',
            confirmText: 'Sim, excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (!ok) return;

        try {
            const { error } = await supabase.from('suppliers').delete().eq('id', params.id);
            if (error) throw error;
            toast.success('Fornecedor excluído com sucesso!');
            router.push('/dashboard/suppliers');
        } catch (error: any) {
            console.error('Error deleting:', error);
            toast.error('Erro ao excluir fornecedor: ' + error.message);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
            </div>
        );
    }

    if (!supplier) {
        return (
            <div className="text-center py-20">
                <p className="text-neutral-500 text-lg">Fornecedor não encontrado.</p>
                <button onClick={() => router.back()} className="mt-4 text-blue-600 hover:underline">Voltar</button>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-5xl mx-auto pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full transition-colors">
                        <ArrowLeft size={24} className="text-neutral-600" />
                    </button>
                    <div>
                        <div className="flex items-center gap-2 text-sm text-neutral-500 mb-1">
                            <Truck size={14} /> Fornecedor
                        </div>
                        <h1 className="text-2xl font-bold text-neutral-900">{supplier.name}</h1>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href={`/dashboard/suppliers/${params.id}/edit`} className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-lg text-sm font-bold text-neutral-700 hover:bg-neutral-50 transition-colors">
                        <Edit size={18} /> Editar
                    </Link>
                    <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-lg text-sm font-bold text-red-600 hover:bg-red-100 transition-colors">
                        <Trash2 size={18} /> Excluir
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Info Cards */}
                <div className="lg:col-span-2 space-y-6">
                    {/* General Info */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center gap-2">
                            <Building2 size={18} /> Dados Gerais
                        </div>
                        <div className="p-6 grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wide">CNPJ / Identificação</label>
                                <p className="text-neutral-900 font-medium mt-1">{supplier.cnpj || 'Não informado'}</p>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Nome do Contato</label>
                                <p className="text-neutral-900 font-medium mt-1 flex items-center gap-1.5">
                                    <User size={16} className="text-neutral-400" />
                                    {supplier.contact_name || 'Não informado'}
                                </p>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Endereço Completo</label>
                                <p className="text-neutral-900 font-medium mt-1 flex items-center gap-1.5">
                                    <MapPin size={16} className="text-neutral-400 shrink-0" />
                                    {supplier.address || 'Não informado'}
                                </p>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Categorias Fornecidas</label>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {supplier.products?.split(',').map((p: string) => (
                                        <span key={p} className="px-3 py-1 bg-neutral-100 text-neutral-700 rounded-full text-xs font-bold border border-neutral-200">
                                            {p.trim()}
                                        </span>
                                    )) || <span className="text-neutral-400 italic text-sm">Nenhuma categoria informada</span>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Products List */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Package size={18} /> Produtos Deste Fornecedor
                            </div>
                            <span className="text-xs bg-neutral-200 text-neutral-700 px-2 py-1 rounded-full">{products.length}</span>
                        </div>
                        <div className="divide-y divide-neutral-100">
                            {products.length === 0 ? (
                                <div className="p-8 text-center text-neutral-500">
                                    Nenhum produto vinculado a este fornecedor.
                                </div>
                            ) : (
                                products.map(product => (
                                    <div key={product.id} className="p-4 flex items-center justify-between hover:bg-neutral-50 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 bg-neutral-100 rounded-md overflow-hidden border border-neutral-200">
                                                {product.image_url ? (
                                                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-neutral-300 font-bold text-xs italic">N/A</div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-bold text-neutral-900 group-hover:text-blue-600 transition-colors">{product.name}</p>
                                                <p className="text-xs text-neutral-500">Estoque: {product.quantity} | Preço Venda: R$ {product.sale_price}</p>
                                            </div>
                                        </div>
                                        <Link 
                                            href={`/dashboard/inventory/${product.id}`}
                                            className="p-2 text-neutral-400 hover:text-neutral-900"
                                        >
                                            <ArrowLeft className="rotate-180" size={18} />
                                        </Link>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar: Contact Info */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900">
                            Canais de Contato
                        </div>
                        <div className="p-6 space-y-4">
                            <a 
                                href={`tel:${supplier.phone}`}
                                className="flex items-center gap-4 p-3 bg-neutral-50 rounded-lg hover:bg-neutral-100 transition-colors group"
                            >
                                <div className="p-2 bg-neutral-900 text-white rounded-md">
                                    <Phone size={18} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-neutral-500 uppercase">Telefone</p>
                                    <p className="text-neutral-900 font-bold">{supplier.phone || 'Não informado'}</p>
                                </div>
                            </a>

                            <a 
                                href={`https://wa.me/55${supplier.phone?.replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-4 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors group border border-green-100"
                            >
                                <div className="p-2 bg-green-600 text-white rounded-md">
                                    <MessageCircle size={18} />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-green-700 uppercase">WhatsApp</p>
                                    <p className="text-green-900 font-bold">Conversar Agora</p>
                                </div>
                            </a>

                            <a 
                                href={`mailto:${supplier.email}`}
                                className={`flex items-center gap-4 p-3 rounded-lg transition-colors group border ${supplier.email ? 'bg-blue-50 hover:bg-blue-100 border-blue-100' : 'bg-neutral-50 opacity-50 cursor-not-allowed'}`}
                                onClick={e => !supplier.email && e.preventDefault()}
                            >
                                <div className={`p-2 rounded-md ${supplier.email ? 'bg-blue-600 text-white' : 'bg-neutral-400 text-white'}`}>
                                    <Mail size={18} />
                                </div>
                                <div>
                                    <p className={`text-xs font-bold uppercase ${supplier.email ? 'text-blue-700' : 'text-neutral-500'}`}>E-mail</p>
                                    <p className={`font-bold ${supplier.email ? 'text-blue-900' : 'text-neutral-400'}`}>{supplier.email || 'Não informado'}</p>
                                </div>
                            </a>
                        </div>
                    </div>

                    {/* Stats/Meta */}
                    <div className="bg-neutral-900 text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
                        <div className="relative z-10">
                            <p className="text-neutral-400 text-xs font-bold uppercase tracking-wider mb-1">Desde</p>
                            <div className="flex items-center gap-2 text-xl font-bold mb-4">
                                <Calendar size={20} className="text-blue-400" />
                                {new Date(supplier.created_at).toLocaleDateString('pt-BR')}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-neutral-400">
                                <Tag size={16} />
                                Fornecedor Ativo
                            </div>
                        </div>
                        {/* Subtle background decoration */}
                        <Truck className="absolute -right-4 -bottom-4 w-24 h-24 text-white/5 rotate-12" />
                    </div>
                </div>
            </div>
        </div>
    );
}
