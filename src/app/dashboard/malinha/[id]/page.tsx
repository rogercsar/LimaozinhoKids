'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Plus, Search, Trash2, Save, X } from 'lucide-react';

type MalinhaType = 'event' | 'quote';

export default function MalinhaItemPage() {
    const router = useRouter();
    const params = useParams();
    const id = params?.id;

    const [type, setType] = useState<MalinhaType>('event');
    const [title, setTitle] = useState('');
    const [date, setDate] = useState('');
    const [client, setClient] = useState('');
    const [responsible, setResponsible] = useState('');
    const [location, setLocation] = useState('');
    const [status, setStatus] = useState<'active' | 'inactive'>('active');

    // Product Selection
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');

    // Mock Products
    const MOCK_PRODUCTS = [
        { id: 1, name: 'Café Especial 250g', price: 25.00, stock: 50 },
        { id: 2, name: 'Caneca Cerâmica', price: 35.00, stock: 20 },
        { id: 3, name: 'Filtro de Papel V60', price: 12.00, stock: 100 },
        { id: 4, name: 'Café Blend 1kg', price: 80.00, stock: 15 },
    ];

    // Mock Data Load (Simulating fetch)
    useEffect(() => {
        // In a real app, fetch data by ID
        if (id) {
            // Simulating loading data for demo purposes
            // We'll create a mock item based on the ID to show it works
            const isQuote = Number(id) > 100; // purely for demo differentiation

            setType(isQuote ? 'quote' : 'event');
            setTitle(isQuote ? 'Orçamento Casamento João' : 'Aniversário Maria McCall');
            setDate(isQuote ? '2024-06-15' : '2024-05-20');
            setClient(isQuote ? 'João Silva' : 'Maria McCall');
            setResponsible('Carlos Gerente'); // Mock value
            if (!isQuote) setLocation('Salão de Festas Central');

            // Mock some initial products
            setSelectedProducts([
                { id: 1, name: 'Café Especial 250g', price: 25.00, quantity: 10 },
                { id: 2, name: 'Caneca Cerâmica', price: 35.00, quantity: 2 }
            ]);
        }
    }, [id]);

    const filteredProducts = MOCK_PRODUCTS.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddProduct = (product: any) => {
        const existing = selectedProducts.find(p => p.id === product.id);
        if (existing) {
            setSelectedProducts(prev => prev.map(p =>
                p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
            ));
        } else {
            setSelectedProducts(prev => [...prev, { ...product, quantity: 1 }]);
        }
        setIsProductModalOpen(false);
    };

    const handleRemoveProduct = (id: number) => {
        setSelectedProducts(prev => prev.filter(p => p.id !== id));
    };

    const handleUpdateQuantity = (id: number, delta: number) => {
        setSelectedProducts(prev => prev.map(p => {
            if (p.id === id) {
                const newQty = Math.max(1, p.quantity + delta);
                return { ...p, quantity: newQty };
            }
            return p;
        }));
    };

    const handleSave = () => {
        console.log('Updating:', { id, type, title, date, client, location, status, selectedProducts });
        alert(`${type === 'event' ? 'Evento' : 'Orçamento'} atualizado com sucesso!`);
        router.push('/dashboard/malinha');
    };

    return (
        <div className="max-w-4xl mx-auto pb-20">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full">
                    <ArrowLeft size={24} className="text-neutral-600" />
                </button>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-neutral-900">Editar Detalhes</h1>
                    <p className="text-sm text-neutral-500">ID: {id}</p>
                </div>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Main Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info Card */}
                    <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
                        <div className="flex justify-between items-center">
                            <h2 className="font-bold text-lg text-neutral-900">Informações Básicas</h2>
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${type === 'event' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                {type === 'event' ? 'Evento' : 'Orçamento'}
                            </span>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Título / Nome</label>
                            <input
                                className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-900 focus:ring-2 focus:ring-neutral-900 focus:outline-none"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">Data</label>
                                <input
                                    type="date"
                                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-900 focus:ring-2 focus:ring-neutral-900 focus:outline-none"
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">Cliente</label>
                                <input
                                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-900 focus:ring-2 focus:ring-neutral-900 focus:outline-none"
                                    value={client}
                                    onChange={e => setClient(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-neutral-700 mb-1">Responsável</label>
                                <input
                                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-900 focus:ring-2 focus:ring-neutral-900 focus:outline-none"
                                    value={responsible}
                                    onChange={e => setResponsible(e.target.value)}
                                />
                            </div>
                            {type === 'event' && (
                                <div>
                                    <label className="block text-sm font-medium text-neutral-700 mb-1">Local</label>
                                    <input
                                        className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-neutral-900 focus:ring-2 focus:ring-neutral-900 focus:outline-none"
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-neutral-100 mt-4">
                            <input
                                type="checkbox"
                                id="active"
                                checked={status === 'inactive'}
                                onChange={(e) => setStatus(e.target.checked ? 'inactive' : 'active')}
                                className="w-4 h-4 text-neutral-900 rounded focus:ring-neutral-900"
                            />
                            <label htmlFor="active" className="text-sm font-medium text-neutral-700 select-none cursor-pointer">
                                Inativo / Cancelado
                            </label>
                        </div>
                    </div>

                    {/* Products Card */}
                    <div className="bg-white p-6 rounded-xl border border-neutral-200">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-bold text-lg text-neutral-900">Produtos Selecionados</h2>
                            <button
                                onClick={() => setIsProductModalOpen(true)}
                                className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
                            >
                                <Plus size={16} /> Adicionar
                            </button>
                        </div>

                        {selectedProducts.length === 0 ? (
                            <div className="text-center py-8 text-neutral-500 bg-neutral-50 rounded-lg border border-dashed border-neutral-200">
                                <p>Nenhum produto selecionado.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {selectedProducts.map(item => (
                                    <div key={item.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-100">
                                        <div>
                                            <p className="font-medium text-neutral-900">{item.name}</p>
                                            <p className="text-xs text-neutral-500">R$ {item.price.toFixed(2)} un.</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center bg-white rounded-md border border-neutral-200">
                                                <button
                                                    onClick={() => handleUpdateQuantity(item.id, -1)}
                                                    className="px-2 py-1 text-neutral-500 hover:text-neutral-900"
                                                >
                                                    -
                                                </button>
                                                <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                                <button
                                                    onClick={() => handleUpdateQuantity(item.id, 1)}
                                                    className="px-2 py-1 text-neutral-500 hover:text-neutral-900"
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <button
                                                onClick={() => handleRemoveProduct(item.id)}
                                                className="text-red-500 hover:text-red-700 p-1"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Summary Sidebar */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-neutral-200 sticky top-6">
                        <h2 className="font-bold text-lg text-neutral-900 mb-4">Resumo</h2>

                        <div className="space-y-2 mb-6">
                            <div className="flex justify-between text-sm">
                                <span className="text-neutral-500">Status</span>
                                <span className={`font-bold uppercase ${status === 'active' ? 'text-green-600' : 'text-neutral-400'}`}>
                                    {status === 'active' ? 'Ativo' : 'Inativo'}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-neutral-500">Itens</span>
                                <span className="font-medium">{selectedProducts.reduce((acc, p) => acc + p.quantity, 0)}</span>
                            </div>
                            <div className="flex justify-between text-base font-bold text-neutral-900 pt-2 border-t border-neutral-100">
                                <span>Total Estimado</span>
                                <span>R$ {selectedProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0).toFixed(2)}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            className="w-full bg-neutral-900 text-white py-3 rounded-lg font-medium hover:bg-neutral-800 flex items-center justify-center gap-2"
                        >
                            <Save size={18} />
                            Salvar Alterações
                        </button>
                    </div>
                </div>
            </div>

            {/* Product Selection Modal */}
            {isProductModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="p-4 border-b border-neutral-200 flex justify-between items-center">
                            <h3 className="font-bold text-lg">Adicionar Produto</h3>
                            <button onClick={() => setIsProductModalOpen(false)} className="p-1 hover:bg-neutral-100 rounded-full">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-4 border-b border-neutral-200">
                            <div className="relative">
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Buscar produto..."
                                    className="w-full pl-10 pr-4 py-2 border border-neutral-200 rounded-lg text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                                <Search className="absolute left-3 top-2.5 text-neutral-400" size={18} />
                            </div>
                        </div>

                        <div className="overflow-y-auto flex-1 p-2">
                            {filteredProducts.map(product => (
                                <button
                                    key={product.id}
                                    onClick={() => handleAddProduct(product)}
                                    className="w-full text-left p-3 hover:bg-neutral-50 rounded-lg flex justify-between items-center group transition-colors"
                                >
                                    <div>
                                        <p className="font-medium text-neutral-900">{product.name}</p>
                                        <p className="text-xs text-neutral-500">Estoque: {product.stock}</p>
                                    </div>
                                    <div className="text-sm font-bold text-neutral-900 group-hover:text-blue-600">
                                        R$ {product.price.toFixed(2)}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
