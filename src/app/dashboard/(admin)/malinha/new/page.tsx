'use client';
import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Plus, Search, Trash2, Save, X, Loader2, MapPin, Calendar, Target, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fetchCEPData, formatCEP } from '@/utils/documentValidation';
import { useFeedback } from '@/components/ui/FeedbackModal';
import Select from '@/components/ui/Select';
import { QuickCustomerModal } from '@/components/customers/QuickCustomerModal';

type MalinhaType = 'event' | 'quote';

function NewMalinhaContent() {
    const { showSuccess, showError, showWarning } = useFeedback();
    const router = useRouter();
    const searchParams = useSearchParams();
    const paramType = searchParams.get('type');

    const [type, setType] = useState<MalinhaType>('event');
    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [targetAmount, setTargetAmount] = useState<string>('');
    const [client, setClient] = useState('');
    const [responsible, setResponsible] = useState('');
    const [location, setLocation] = useState('');
    const [cep, setCep] = useState('');
    const [searchingCep, setSearchingCep] = useState(false);
    const [status, setStatus] = useState<'active' | 'inactive'>('active');
    const [saving, setSaving] = useState(false);

    // Product Selection
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState<any[]>([]);

    // Customer Selection & Quick Registration
    const [customers, setCustomers] = useState<any[]>([]);
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

    const handleSearchCEP = async (cepInput?: string) => {
        const targetCep = (cepInput || cep).replace(/\D/g, '');
        if (targetCep.length !== 8) {
            showWarning('Por favor, informe um CEP válido com 8 dígitos.', 'CEP Inválido');
            return;
        }
        setSearchingCep(true);
        try {
            const res = await fetchCEPData(targetCep);
            const addressString = `${res.logradouro}, ${res.bairro} - ${res.localidade}/${res.uf}`;
            setLocation(addressString);
            setCep(res.cep);
        } catch (err: any) {
            showError(err.message || 'Erro ao buscar CEP no ViaCEP.', 'Erro ao Buscar CEP');
        } finally {
            setSearchingCep(false);
        }
    };

    useEffect(() => {
        if (paramType === 'quote') {
            setType('quote');
        } else if (paramType === 'event') {
            setType('event');
        }
    }, [paramType]);

    useEffect(() => {
        const fetchInitialData = async () => {
            const { data: productsData } = await supabase
                .from('products')
                .select('*')
                .order('name');
            if (productsData) setProducts(productsData);

            const { data: customersData } = await supabase
                .from('customers')
                .select('id, name, phone, address, cep')
                .order('name');
            if (customersData) setCustomers(customersData);
        };
        fetchInitialData();
    }, []);

    const filteredProducts = products.filter(p =>
        (p.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleAddProduct = (product: any) => {
        const existing = selectedProducts.find(p => p.id === product.id);
        if (existing) {
            setSelectedProducts(prev => prev.map(p =>
                p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
            ));
        } else {
            setSelectedProducts(prev => [...prev, { 
                id: product.id,
                name: product.name,
                price: Number(product.sale_price || product.price || 0),
                quantity: 1,
                image_url: product.image_url
            }]);
        }
        setIsProductModalOpen(false);
    };

    const handleRemoveProduct = (id: string | number) => {
        setSelectedProducts(prev => prev.filter(p => p.id !== id));
    };

    const handleUpdateQuantity = (id: string | number, delta: number) => {
        setSelectedProducts(prev => prev.map(p => {
            if (p.id === id) {
                const newQty = Math.max(1, p.quantity + delta);
                return { ...p, quantity: newQty };
            }
            return p;
        }));
    };

    const handleSave = async () => {
        if (!title.trim()) return showWarning('Informe o título da campanha ou orçamento.', 'Campo Obrigatório');
        if (type === 'event' && !startDate) return showWarning('Informe a data inicial da campanha.', 'Campo Obrigatório');
        setSaving(true);

        const parsedTarget = parseFloat(targetAmount.replace(/\./g, '').replace(',', '.')) || 0;
        const totalAmount = selectedProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0);

        const baseRecord: any = {
            type, // 'event' or 'quote'
            title: title.trim(),
            event_date: startDate || new Date().toISOString().split('T')[0],
            customer_name: type === 'quote' ? (client.trim() || null) : (endDate || null),
            responsible: responsible.trim() || null,
            location: type === 'quote' ? (location.trim() || null) : null,
            status: status || 'active',
            items: selectedProducts,
            total_amount: type === 'event' ? (parsedTarget || totalAmount) : totalAmount,
        };

        try {
            // Tenta inserir primeiro com as colunas dedicadas de campanhas
            const fullRecord = {
                ...baseRecord,
                start_date: startDate || null,
                end_date: endDate || null,
                target_amount: parsedTarget || 0,
            };

            const { error: fullError } = await supabase
                .from('events_quotes')
                .insert([fullRecord]);

            if (fullError) {
                // Se a coluna ainda não foi adicionada no banco, fallback seguro sem quebrar
                if (fullError.code === '42703' || fullError.code === 'PGRST204' || fullError.message?.includes('column')) {
                    const { error: fallbackError } = await supabase
                        .from('events_quotes')
                        .insert([baseRecord]);
                    if (fallbackError) throw fallbackError;
                } else {
                    throw fullError;
                }
            }

            showSuccess(`${type === 'event' ? 'Campanha / Evento' : 'Orçamento'} criado com sucesso!`, 'Salvo com Sucesso');
            router.push('/dashboard/malinha');
        } catch (error: any) {
            console.error('Erro ao salvar evento/orçamento:', error);
            showError(`Erro ao salvar: ${error?.message || 'Erro desconhecido'}. Verifique a conexão com o Supabase.`, 'Erro ao Salvar');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto pb-20">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full text-neutral-600">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-2xl font-bold text-neutral-900">
                    Novo {type === 'event' ? 'Campanha / Evento' : 'Orçamento'}
                </h1>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
                {/* Main Form */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Basic Info Card */}
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
                        <h2 className="font-bold text-lg text-neutral-900 mb-4">Informações da {type === 'event' ? 'Campanha' : 'Proposta'}</h2>

                        {/* Type Selection */}
                        <div className="flex gap-4 p-1 bg-neutral-100 rounded-xl">
                            <button
                                onClick={() => setType('event')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${type === 'event' ? 'bg-neutral-900 shadow text-white' : 'text-neutral-500 hover:text-neutral-900'}`}
                            >
                                Campanha / Evento
                            </button>
                            <button
                                onClick={() => setType('quote')}
                                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${type === 'quote' ? 'bg-neutral-900 shadow text-white' : 'text-neutral-500 hover:text-neutral-900'}`}
                            >
                                Orçamento
                            </button>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-neutral-700 mb-1">
                                Título / Nome da {type === 'event' ? 'Campanha / Evento' : 'Proposta'}
                            </label>
                            <input
                                className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                placeholder={type === 'event' ? "Ex: Campanha Primavera Kids / Feira Escolar" : "Ex: Orçamento Kit Festas"}
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                            />
                        </div>

                        {type === 'event' ? (
                            /* Campos específicos de Campanha / Evento */
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-neutral-700 mb-1 flex items-center gap-1.5">
                                            <Calendar size={14} className="text-neutral-500" /> Data Inicial
                                        </label>
                                        <input
                                            type="date"
                                            className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                            value={startDate}
                                            onChange={e => setStartDate(e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-neutral-700 mb-1 flex items-center gap-1.5">
                                            <Calendar size={14} className="text-neutral-500" /> Data Final
                                        </label>
                                        <input
                                            type="date"
                                            className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                            value={endDate}
                                            onChange={e => setEndDate(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-neutral-700 mb-1 flex items-center gap-1.5">
                                            <Target size={14} className="text-[#25D366]" /> Meta / Objetivo (R$)
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400">R$</span>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                                placeholder="0,00"
                                                value={targetAmount}
                                                onChange={e => setTargetAmount(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-neutral-700 mb-1">Responsável pela Campanha</label>
                                        <input
                                            className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                            placeholder="Nome da vendedora / responsável"
                                            value={responsible}
                                            onChange={e => setResponsible(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </>
                        ) : (
                            /* Campos específicos de Orçamento */
                            <>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-neutral-700 mb-1">Data do Orçamento</label>
                                        <input
                                            type="date"
                                            className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                            value={startDate}
                                            onChange={e => setStartDate(e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="block text-xs font-semibold text-neutral-700">Cliente</label>
                                            <button
                                                type="button"
                                                onClick={() => setIsCustomerModalOpen(true)}
                                                className="text-[11px] font-bold text-[#1fad53] hover:text-[#188c42] flex items-center gap-1 transition-colors"
                                            >
                                                <Plus size={13} /> Novo Cliente
                                            </button>
                                        </div>
                                        <Select
                                            options={customers.map(c => ({ id: c.name, name: c.name }))}
                                            value={client}
                                            valueType="id"
                                            onChange={(val) => {
                                                setClient(val as string);
                                                const found = customers.find(c => c.name === val);
                                                if (found?.address && !location) {
                                                    setLocation(found.address);
                                                    if (found.cep) setCep(found.cep);
                                                }
                                            }}
                                            onAddNew={() => setIsCustomerModalOpen(true)}
                                            placeholder="Selecione o cliente..."
                                            icon={<User size={16} />}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-neutral-700 mb-1">Responsável</label>
                                    <input
                                        className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                        placeholder="Nome da vendedora / responsável"
                                        value={responsible}
                                        onChange={e => setResponsible(e.target.value)}
                                    />
                                </div>

                                {/* Endereço / Local apenas para Orçamentos */}
                                <div className="space-y-3 p-4 bg-neutral-50 rounded-xl border border-neutral-200/80">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                                            <MapPin size={15} className="text-[#25D366]" /> Local / Endereço da Entrega
                                        </label>
                                        <span className="text-[10px] font-semibold text-neutral-400">Consulta via ViaCEP</span>
                                    </div>

                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            className="flex-1 px-3 py-2 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                            placeholder="Informe o CEP (ex: 01001-000)"
                                            value={cep}
                                            maxLength={9}
                                            onChange={e => {
                                                const formatted = formatCEP(e.target.value);
                                                setCep(formatted);
                                                const clean = formatted.replace(/\D/g, '');
                                                if (clean.length === 8) {
                                                    handleSearchCEP(formatted);
                                                }
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleSearchCEP()}
                                            disabled={searchingCep}
                                            className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold hover:bg-neutral-800 transition-colors flex items-center gap-1.5 disabled:opacity-50 shrink-0"
                                        >
                                            {searchingCep ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                                            <span>Buscar CEP</span>
                                        </button>
                                    </div>

                                    <input
                                        className="w-full px-4 py-2.5 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                        placeholder="Endereço completo (Rua, Número, Bairro, Cidade/UF)"
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                    />
                                </div>
                            </>
                        )}
                    </div>

                    {/* Products Card */}
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="font-bold text-lg text-neutral-900">Produtos Selecionados</h2>
                            <button
                                type="button"
                                onClick={() => setIsProductModalOpen(true)}
                                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-lg"
                            >
                                <Plus size={16} /> Adicionar Peças
                            </button>
                        </div>

                        {selectedProducts.length === 0 ? (
                            <div className="text-center py-8 text-neutral-400 bg-neutral-50 rounded-xl border border-dashed border-neutral-200 text-xs">
                                <p>Nenhum produto selecionado para este {type === 'event' ? 'evento' : 'orçamento'}.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {selectedProducts.map(item => (
                                    <div key={item.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl border border-neutral-100">
                                        <div>
                                            <p className="font-bold text-xs text-neutral-900">{item.name}</p>
                                            <p className="text-[10px] text-neutral-500 font-semibold">
                                                {item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} un.
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center bg-white rounded-lg border border-neutral-200">
                                                <button
                                                    type="button"
                                                    onClick={() => handleUpdateQuantity(item.id, -1)}
                                                    className="px-2.5 py-1 text-neutral-500 hover:text-neutral-900 font-bold"
                                                >
                                                    -
                                                </button>
                                                <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleUpdateQuantity(item.id, 1)}
                                                    className="px-2.5 py-1 text-neutral-500 hover:text-neutral-900 font-bold"
                                                >
                                                    +
                                                </button>
                                            </div>
                                            <button
                                                type="button"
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
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs sticky top-6 space-y-5">
                        <h2 className="font-bold text-lg text-neutral-900 border-b border-neutral-100 pb-2">Resumo</h2>

                        <div className="space-y-2">
                            <div className="flex justify-between text-xs">
                                <span className="text-neutral-500">Qtd Peças</span>
                                <span className="font-bold text-neutral-900">{selectedProducts.reduce((acc, p) => acc + p.quantity, 0)} itens</span>
                            </div>
                            <div className="flex justify-between text-sm font-black text-neutral-900 pt-3 border-t border-neutral-100">
                                <span>Total Estimado</span>
                                <span>
                                    {selectedProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={!title.trim() || saving}
                            className="w-full bg-neutral-900 text-white py-3 rounded-xl font-bold text-xs hover:bg-black disabled:opacity-50 flex items-center justify-center gap-2 shadow-md transition-all"
                        >
                            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                            {saving ? 'Salvando...' : `Salvar ${type === 'event' ? 'Evento' : 'Orçamento'}`}
                        </button>
                    </div>
                </div>
            </div>

            {/* Product Selection Modal */}
            {isProductModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="p-4 border-b border-neutral-200 flex justify-between items-center">
                            <h3 className="font-bold text-sm text-neutral-900">Adicionar Produtos</h3>
                            <button onClick={() => setIsProductModalOpen(false)} className="p-1 hover:bg-neutral-100 rounded-full text-neutral-400">
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-4 border-b border-neutral-100">
                            <div className="relative">
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Buscar produto por nome..."
                                    className="w-full pl-9 pr-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                                <Search className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                            </div>
                        </div>

                        <div className="overflow-y-auto flex-1 p-3 space-y-1">
                            {filteredProducts.map(product => (
                                <button
                                    key={product.id}
                                    onClick={() => handleAddProduct(product)}
                                    className="w-full text-left p-3 hover:bg-neutral-50 rounded-xl flex justify-between items-center group transition-colors border border-transparent hover:border-neutral-200"
                                >
                                    <div>
                                        <p className="font-bold text-xs text-neutral-900">{product.name}</p>
                                        <p className="text-[10px] text-neutral-500 font-medium">Estoque: {product.quantity ?? product.stock_quantity ?? 0} un</p>
                                    </div>

                                    <div className="text-xs font-black text-neutral-900 group-hover:text-blue-600">
                                        {Number(product.price ?? product.sale_price ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Customer Registration Modal */}
            <QuickCustomerModal
                isOpen={isCustomerModalOpen}
                onClose={() => setIsCustomerModalOpen(false)}
                onCustomerCreated={(newCust) => {
                    setCustomers(prev => [...prev, newCust].sort((a, b) => a.name.localeCompare(b.name)));
                    setClient(newCust.name);
                    if (newCust.address && !location) {
                        setLocation(newCust.address);
                        if (newCust.cep) setCep(newCust.cep);
                    }
                }}
            />
        </div>
    );
}

export default function NewMalinhaPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-full p-8">
                <Loader2 className="animate-spin text-neutral-400" size={32} />
            </div>
        }>
            <NewMalinhaContent />
        </Suspense>
    );
}
