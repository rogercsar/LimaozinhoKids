'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import QRCode from 'react-qr-code';
import { useCart } from '@/components/providers/CartProvider';
import Link from 'next/link';

export default function CatalogPage() {
    const [products, setProducts] = useState<any[]>([]);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data, error } = await supabase.from('products').select('*');
                if (error) throw error;
                if (data) setProducts(data);
            } catch (error) {
                console.error('Catalog: Error fetching products, using mock data', error);
                setProducts([
                    { id: '1', name: 'Vestido Florido', category: 'Roupas', sale_price: 159.90 },
                    { id: '2', name: 'Camisa Linho', category: 'Roupas', sale_price: 129.90 },
                    { id: '3', name: 'Calça Jeans', category: 'Jeans', sale_price: 189.90 },
                    { id: '4', name: 'Bolsa Couro', category: 'Acessórios', sale_price: 299.90 },
                ]);
            }
        };
        fetchProducts();
    }, []);

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(product => (
                <div key={product.id} className="bg-white rounded-lg shadow-sm overflow-hidden border border-neutral-100 group flex flex-col">
                    <Link href={`/catalog/${product.id}`} className="block relative">
                        <div className="h-48 bg-neutral-50 flex items-center justify-center text-neutral-300 relative group-hover:opacity-90 transition-opacity overflow-hidden">
                            {product.image_url ? (
                                <img 
                                    src={product.image_url} 
                                    alt={product.name} 
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="text-xs uppercase tracking-widest font-bold opacity-30">Sem Foto</span>
                            )}
                            <div className="absolute bottom-2 right-2 opacity-30 group-hover:opacity-100 transition-opacity bg-white/80 backdrop-blur-sm p-1 rounded-md shadow-sm">
                                <QRCode value={`/catalog?product=${product.id}`} size={40} />
                            </div>
                        </div>
                    </Link>

                    <div className="p-4 flex flex-col flex-1">
                        <Link href={`/catalog/${product.id}`} className="block">
                            <h3 className="font-medium text-neutral-900 line-clamp-1 hover:underline">{product.name}</h3>
                        </Link>
                        <p className="text-sm text-neutral-500 mb-2">{product.category}</p>
                        <div className="mt-auto flex flex-col gap-3">
                            <span className="font-bold text-lg text-neutral-900">R$ {product.sale_price}</span>
                            <div className="grid grid-cols-2 gap-2">
                                <Link 
                                    href={`/catalog/${product.id}`}
                                    className="text-center bg-neutral-100 text-neutral-900 text-xs px-3 py-2 rounded-md hover:bg-neutral-200 transition-colors font-medium"
                                >
                                    Ver Detalhes
                                </Link>
                                <button
                                    onClick={() => addToCart(product)}
                                    className="bg-neutral-900 text-white text-xs px-3 py-2 rounded-md hover:bg-neutral-800 transition-colors font-medium"
                                >
                                    Adicionar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
