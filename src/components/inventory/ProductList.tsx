'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Edit, Trash2, Eye, Loader2, Copy, Search, X } from 'lucide-react';
import { Pagination } from '@/components/ui/Pagination';
import { useAuth } from '@/components/providers/AuthProvider';
import { useFeedback } from '@/components/ui/FeedbackModal';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import QRCode from 'react-qr-code';

export function ProductList() {
    const { hasPermission } = useAuth();
    const { confirm, toast } = useFeedback();
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const itemsPerPage = 10;
    const router = useRouter();

    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setCurrentPage(1);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        fetchProducts();
    }, [currentPage, debouncedSearch, filterDate]);

    async function fetchProducts() {
        try {
            setLoading(true);
            const from = (currentPage - 1) * itemsPerPage;
            const to = from + itemsPerPage - 1;

            let query = supabase
                .from('products')
                .select('*, categories(name), colors(name), sizes(name)', { count: 'exact' });

            if (debouncedSearch) {
                // Busca em nome, categoria (texto), cor (texto) e tamanho (texto)
                query = query.or(`name.ilike.%${debouncedSearch}%,category.ilike.%${debouncedSearch}%,color.ilike.%${debouncedSearch}%,size.ilike.%${debouncedSearch}%`);
            }

            if (filterDate) {
                query = query.gte('created_at', `${filterDate}T00:00:00`).lte('created_at', `${filterDate}T23:59:59`);
            }

            const { data, error, count } = await query
                .order('created_at', { ascending: false })
                .range(from, to);

            if (error) throw error;
            if (data) {
                setProducts(data);
                setTotalCount(count || 0);
            }
        } catch (error) {
            console.error('Error fetching products:', error);
            setProducts([]);
            setTotalCount(0);
        } finally {
            setLoading(false);
        }
    }

    /* Mock Delete for now in UI */
    const handleDelete = async (id: string) => {
        const ok = await confirm({
            title: 'Excluir Produto',
            message: 'Tem certeza que deseja excluir este produto do estoque? Esta ação é irreversível.',
            confirmText: 'Sim, excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (!ok) return;
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (!error) {
            toast.success('Produto excluído com sucesso!');
            fetchProducts();
        } else {
            toast.error('Erro ao excluir produto: ' + error.message);
        }
    };

    return (
        <div className="space-y-4">
            {/* Search and Filters */}
            <div className="bg-white p-4 rounded-md border border-neutral-200 shadow-sm flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Pesquisar</label>
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-neutral-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Nome, categoria, cor ou tamanho..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 w-full border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 outline-none text-sm"
                        />
                        {searchTerm && (
                            <button 
                                onClick={() => setSearchTerm('')}
                                className="absolute right-3 top-2.5 text-neutral-400 hover:text-neutral-600"
                            >
                                <X size={18} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="w-full md:w-48">
                    <label className="block text-xs font-bold text-neutral-500 uppercase mb-1">Data de Cadastro</label>
                    <input 
                        type="date"
                        value={filterDate}
                        onChange={(e) => { setFilterDate(e.target.value); setCurrentPage(1); }}
                        className="px-4 py-2 w-full border border-neutral-300 rounded-md focus:ring-2 focus:ring-neutral-900 outline-none text-sm"
                    />
                </div>

                {(searchTerm || filterDate) && (
                    <button 
                        onClick={() => { setSearchTerm(''); setFilterDate(''); setCurrentPage(1); }}
                        className="text-sm text-red-600 font-medium hover:underline pb-2"
                    >
                        Limpar Filtros
                    </button>
                )}
            </div>

            <div className="bg-white rounded-md border border-neutral-200 overflow-hidden relative min-h-[200px]">
                {loading && (
                    <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
                        <Loader2 className="animate-spin text-neutral-400" size={40} />
                    </div>
                )}
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral-200">
                    <thead className="bg-neutral-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Nome</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Categ.</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Cor</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Tam.</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Estoque</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Preço</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase tracking-wider">QR Code</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-neutral-200">
                        {products.map((product: any) => (
                            <tr key={product.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">{product.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{product.categories?.name || product.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{product.colors?.name || product.color}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{product.sizes?.name || product.size}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900 font-bold">{product.quantity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">R$ {product.sale_price}</td>
                                <td className="px-6 py-4 whitespace-nowrap flex justify-center">
                                    <div className="bg-white p-1 rounded border border-neutral-100">
                                        <QRCode value={`/catalogo/${product.id}`} size={32} />
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end gap-2 items-center">
                                        <Link href={`/dashboard/inventory/${product.id}`} title="Ver Detalhes" className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors">
                                            <Eye size={16} />
                                        </Link>
                                        {hasPermission('products', 'can_edit') && (
                                            <>
                                                <Link href={`/dashboard/inventory/new?duplicateId=${product.id}`} title="Duplicar Produto" className="text-emerald-600 bg-emerald-50 hover:bg-emerald-100 p-2 rounded-lg transition-colors">
                                                    <Copy size={16} />
                                                </Link>
                                                <Link href={`/dashboard/inventory/new?id=${product.id}`} title="Editar" className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-lg transition-colors">
                                                    <Edit size={16} />
                                                </Link>
                                            </>
                                        )}
                                        {hasPermission('products', 'can_delete') && (
                                            <button onClick={() => handleDelete(product.id)} title="Excluir" className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors">
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                {products.map((product: any) => (
                    <div key={product.id} className="p-4 space-y-3">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-neutral-900">{product.name}</h3>
                                <p className="text-sm text-neutral-500">
                                    {product.categories?.name || product.category} • Cor: {product.colors?.name || product.color} • Tam: {product.sizes?.name || product.size}
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <Link href={`/dashboard/inventory/${product.id}`} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
                                    <Eye size={16} />
                                </Link>
                                {hasPermission('products', 'can_edit') && (
                                    <>
                                        <Link href={`/dashboard/inventory/new?duplicateId=${product.id}`} className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100">
                                            <Copy size={16} />
                                        </Link>
                                        <Link href={`/dashboard/inventory/new?id=${product.id}`} className="p-2 bg-neutral-100 text-neutral-600 rounded-lg hover:bg-neutral-200">
                                            <Edit size={16} />
                                        </Link>
                                    </>
                                )}
                                {hasPermission('products', 'can_delete') && (
                                    <button onClick={() => handleDelete(product.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-between items-center bg-neutral-50 p-3 rounded-lg">
                            <div>
                                <p className="text-xs text-neutral-500 uppercase font-bold">Preço</p>
                                <p className="font-bold text-neutral-900">R$ {product.sale_price}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-neutral-500 uppercase font-bold">Estoque</p>
                                <p className="font-bold text-neutral-900">{product.quantity}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {products.length === 0 && <div className="p-6 text-center text-neutral-500">Nenhum produto cadastrado.</div>}
            
            <Pagination 
                currentPage={currentPage}
                totalPages={Math.ceil(totalCount / itemsPerPage)}
                onPageChange={setCurrentPage}
                totalItems={totalCount}
                itemsPerPage={itemsPerPage}
            />
        </div>
    </div>
    );
}
