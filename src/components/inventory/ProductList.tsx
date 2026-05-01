'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Edit, Trash2, Eye } from 'lucide-react';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import QRCode from 'react-qr-code';

export function ProductList() {
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchProducts();
    }, []);

    async function fetchProducts() {
        try {
            setLoading(true);
            const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });
            if (error) throw error;
            setProducts(data || []);
        } catch (error) {
            console.error('Error fetching products, using mock data:', error);
            // Fallback mock data
            setProducts([
                { id: '1', name: 'Vestido Florido', category: 'Roupas', size: 'M', stock_quantity: 10, sale_price: 159.90, description: 'Vestido leve para o verão.' },
                { id: '2', name: 'Camisa Linho', category: 'Roupas', size: 'G', stock_quantity: 5, sale_price: 129.90, description: 'Camisa de linho premium.' },
                { id: '3', name: 'Calça Jeans', category: 'Jeans', size: '40', stock_quantity: 8, sale_price: 189.90, description: 'Jeans com corte reto.' },
                { id: '4', name: 'Bolsa Couro', category: 'Acessórios', size: 'U', stock_quantity: 3, sale_price: 299.90, description: 'Bolsa de couro legítimo.' },
            ]);
        } finally {
            setLoading(false);
        }
    }

    /* Mock Delete for now in UI */
    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir?')) return;
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (!error) fetchProducts();
    };

    if (loading) return <div>Carregando...</div>;

    return (
        <div className="bg-white rounded-md border border-neutral-200 overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral-200">
                    <thead className="bg-neutral-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Nome</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Categ.</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Tam.</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Estoque</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">Preço</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase tracking-wider">QR Code</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wider">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-neutral-200">
                        {products.map((product) => (
                            <tr key={product.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">{product.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{product.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">{product.size}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900 font-bold">{product.quantity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">R$ {product.sale_price}</td>
                                <td className="px-6 py-4 whitespace-nowrap flex justify-center">
                                    <div className="bg-white p-1 rounded border border-neutral-100">
                                        <QRCode value={`/catalog?product=${product.id}`} size={32} />
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end gap-2 items-center">
                                        <Link href={`/dashboard/inventory/${product.id}`} title="Ver Detalhes" className="text-blue-600 bg-blue-50 hover:bg-blue-100 p-2 rounded-lg transition-colors">
                                            <Eye size={16} />
                                        </Link>
                                        <Link href={`/dashboard/inventory/new?id=${product.id}`} title="Editar" className="text-neutral-600 bg-neutral-100 hover:bg-neutral-200 p-2 rounded-lg transition-colors">
                                            <Edit size={16} />
                                        </Link>
                                        <button onClick={() => handleDelete(product.id)} title="Excluir" className="text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden grid grid-cols-1 divide-y divide-neutral-200">
                {products.map((product) => (
                    <div key={product.id} className="p-4 space-y-3">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-neutral-900">{product.name}</h3>
                                <p className="text-sm text-neutral-500">{product.category} • Tam: {product.size}</p>
                            </div>
                            <div className="flex gap-2">
                                <Link href={`/dashboard/inventory/${product.id}`} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100">
                                    <Eye size={16} />
                                </Link>
                                <Link href={`/dashboard/inventory/new?id=${product.id}`} className="p-2 bg-neutral-100 text-neutral-600 rounded-lg hover:bg-neutral-200">
                                    <Edit size={16} />
                                </Link>
                                <button onClick={() => handleDelete(product.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100">
                                    <Trash2 size={16} />
                                </button>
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
        </div>
    );
}
