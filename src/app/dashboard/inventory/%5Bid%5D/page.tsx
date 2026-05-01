'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { 
    ArrowLeft, Package, Tag, Info, 
    BarChart3, AlertTriangle, Edit, Trash2,
    Truck, Layers, Palette, Maximize, Barcode,
    TrendingUp, DollarSign, Calendar
} from 'lucide-react';
import Link from 'next/link';
import QRCode from 'react-qr-code';

export default function ProductDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const [product, setProduct] = useState<any>(null);
    const [supplier, setSupplier] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            fetchProductDetails();
        }
    }, [params.id]);

    const fetchProductDetails = async () => {
        setLoading(true);
        try {
            // 1. Fetch Product
            const { data: productData, error: productError } = await supabase
                .from('products')
                .select('*')
                .eq('id', params.id)
                .single();

            if (productError) throw productError;
            setProduct(productData);

            // 2. Fetch Supplier if exists
            if (productData.supplier_id) {
                const { data: supplierData } = await supabase
                    .from('suppliers')
                    .select('name, id')
                    .eq('id', productData.supplier_id)
                    .single();
                setSupplier(supplierData);
            }

        } catch (error) {
            console.error('Error fetching details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Tem certeza que deseja excluir este produto?')) return;
        try {
            const { error } = await supabase.from('products').delete().eq('id', params.id);
            if (error) throw error;
            router.push('/dashboard/inventory');
        } catch (error) {
            console.error('Error deleting:', error);
            alert('Erro ao excluir produto.');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="text-center py-20">
                <p className="text-neutral-500 text-lg">Produto não encontrado.</p>
                <button onClick={() => router.back()} className="mt-4 text-blue-600 hover:underline">Voltar</button>
            </div>
        );
    }

    const profit = product.sale_price - (product.cost_price || 0);
    const margin = product.cost_price ? ((profit / product.cost_price) * 100).toFixed(1) : '0';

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
                            <Tag size={14} /> {product.category}
                        </div>
                        <h1 className="text-2xl font-bold text-neutral-900">{product.name}</h1>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 rounded-lg text-sm font-bold text-neutral-700 hover:bg-neutral-50 transition-colors">
                        <Edit size={18} /> Editar
                    </button>
                    <button onClick={handleDelete} className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-lg text-sm font-bold text-red-600 hover:bg-red-100 transition-colors">
                        <Trash2 size={18} /> Excluir
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Image and Primary Info */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="aspect-square bg-neutral-100 flex items-center justify-center relative group">
                            {product.image_url ? (
                                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                                <Package size={64} className="text-neutral-300" />
                            )}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <button className="bg-white p-2 rounded-full shadow-lg">
                                    <Maximize size={20} className="text-neutral-900" />
                                </button>
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-neutral-500 uppercase tracking-wider">Código / SKU</span>
                                <span className="text-sm font-bold text-neutral-900">{product.barcode || 'N/A'}</span>
                            </div>
                            <div className="p-4 bg-neutral-50 rounded-lg flex flex-col items-center gap-3 border border-neutral-100">
                                <QRCode value={`/catalog?product=${product.id}`} size={120} />
                                <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest text-center">QR Code do Produto</p>
                            </div>
                        </div>
                    </div>

                    {/* Stock Card */}
                    <div className="bg-neutral-900 text-white p-6 rounded-xl shadow-lg relative overflow-hidden">
                        <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <p className="text-neutral-400 text-xs font-bold uppercase tracking-wider">Status do Estoque</p>
                                {product.quantity <= (product.min_stock_alert || 5) && (
                                    <span className="flex items-center gap-1 text-[10px] bg-red-500/20 text-red-300 px-2 py-0.5 rounded-full border border-red-500/30">
                                        <AlertTriangle size={10} /> CRÍTICO
                                    </span>
                                )}
                            </div>
                            <div className="flex items-end gap-2 mb-6">
                                <span className="text-5xl font-bold">{product.quantity}</span>
                                <span className="text-neutral-400 mb-1.5 font-medium">unidades</span>
                            </div>
                            <div className="space-y-2">
                                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full transition-all duration-500 ${product.quantity > 10 ? 'bg-green-500' : 'bg-amber-500'}`} 
                                        style={{ width: `${Math.min((product.quantity / 20) * 100, 100)}%` }}
                                    ></div>
                                </div>
                                <p className="text-xs text-neutral-400">Alerta de estoque mínimo em {product.min_stock_alert || 5} un.</p>
                            </div>
                        </div>
                        <Layers className="absolute -right-4 -bottom-4 w-24 h-24 text-white/5 rotate-12" />
                    </div>
                </div>

                {/* Main Content Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* description & attributes */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center gap-2">
                            <Info size={18} /> Detalhes Técnicos
                        </div>
                        <div className="p-6 space-y-6">
                            <div>
                                <label className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Descrição do Produto</label>
                                <p className="text-neutral-800 mt-2 leading-relaxed whitespace-pre-wrap">
                                    {product.description || 'Nenhuma descrição detalhada informada.'}
                                </p>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-neutral-100">
                                <div>
                                    <label className="text-[10px] font-bold text-neutral-400 uppercase">Tamanho</label>
                                    <div className="flex items-center gap-1.5 mt-1 font-bold text-neutral-900">
                                        <Maximize size={14} className="text-neutral-400" /> {product.size || 'N/A'}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-neutral-400 uppercase">Cor</label>
                                    <div className="flex items-center gap-1.5 mt-1 font-bold text-neutral-900">
                                        <Palette size={14} className="text-neutral-400" /> {product.color || 'N/A'}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-neutral-400 uppercase">Categoria</label>
                                    <div className="flex items-center gap-1.5 mt-1 font-bold text-neutral-900">
                                        <Layers size={14} className="text-neutral-400" /> {product.category || 'N/A'}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-neutral-400 uppercase">Fornecedor</label>
                                    <div className="flex items-center gap-1.5 mt-1 font-bold text-blue-600 truncate hover:underline">
                                        <Truck size={14} className="text-neutral-400" />
                                        {supplier ? (
                                            <Link href={`/dashboard/suppliers/${supplier.id}`}>{supplier.name}</Link>
                                        ) : 'Não informado'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Financial Analysis */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center gap-2">
                            <BarChart3 size={18} /> Análise Financeira
                        </div>
                        <div className="p-6 grid md:grid-cols-3 gap-6">
                            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-100">
                                <div className="flex items-center gap-2 text-neutral-500 text-xs font-bold uppercase mb-1">
                                    <DollarSign size={14} /> Preço de Custo
                                </div>
                                <p className="text-xl font-bold text-neutral-900">R$ {product.cost_price?.toFixed(2) || '0.00'}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                                <div className="flex items-center gap-2 text-blue-700 text-xs font-bold uppercase mb-1">
                                    <TrendingUp size={14} /> Preço de Venda
                                </div>
                                <p className="text-xl font-bold text-blue-900">R$ {product.sale_price?.toFixed(2) || '0.00'}</p>
                            </div>
                            <div className="p-4 rounded-xl bg-green-50 border border-green-100">
                                <div className="flex items-center gap-2 text-green-700 text-xs font-bold uppercase mb-1">
                                    <TrendingUp size={14} /> Lucro por Unidade
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <p className="text-xl font-bold text-green-900">R$ {profit.toFixed(2)}</p>
                                    <span className="text-xs font-bold text-green-600">({margin}%)</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Extra / Timeline (Mock for now) */}
                    <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-900 flex items-center gap-2">
                            <Calendar size={18} /> Histórico do Produto
                        </div>
                        <div className="p-6">
                            <div className="flex items-start gap-4">
                                <div className="mt-1.5 h-2 w-2 rounded-full bg-blue-600 ring-4 ring-blue-100"></div>
                                <div>
                                    <p className="text-sm font-bold text-neutral-900">Produto Cadastrado</p>
                                    <p className="text-xs text-neutral-500">{new Date(product.created_at).toLocaleDateString('pt-BR')} às {new Date(product.created_at).toLocaleTimeString('pt-BR')}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
