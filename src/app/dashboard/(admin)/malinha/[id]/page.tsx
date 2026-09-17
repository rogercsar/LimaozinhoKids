'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
    ArrowLeft, Plus, Search, Trash2, Save, X, Loader2, 
    Printer, MessageCircle, Edit3, Eye, Calendar, MapPin, 
    User, ShieldCheck, ShoppingBag, CheckCircle2, AlertCircle, FileText, Target
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fetchCEPData, formatCEP } from '@/utils/documentValidation';
import { useFeedback } from '@/components/ui/FeedbackModal';
import Select from '@/components/ui/Select';
import { QuickCustomerModal } from '@/components/customers/QuickCustomerModal';

type MalinhaType = 'event' | 'quote';

export default function MalinhaItemPage() {
    const { showSuccess, showError, showWarning, showConfirm } = useFeedback();
    const router = useRouter();
    const params = useParams();
    const id = params?.id as string;

    const [isEditing, setIsEditing] = useState(false);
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
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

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
            showError(err.message || 'Erro ao buscar CEP no ViaCEP.', 'Erro no CEP');
        } finally {
            setSearchingCep(false);
        }
    };

    // Product Selection
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [products, setProducts] = useState<any[]>([]);

    // Customer Selection & Quick Registration
    const [customers, setCustomers] = useState<any[]>([]);
    const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);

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

    useEffect(() => {
        const fetchEventDetails = async () => {
            if (!id) return;
            setLoading(true);
            try {
                // 1. Tenta buscar no Supabase
                const { data } = await supabase
                    .from('events_quotes')
                    .select('*')
                    .eq('id', id)
                    .maybeSingle();

                let item = data;

                // 2. Se não encontrou no Supabase, tenta buscar no localStorage
                if (!item) {
                    const localData = JSON.parse(localStorage.getItem('rendacafe_local_events') || '[]');
                    item = localData.find((e: any) => String(e.id) === String(id));
                }

                if (item) {
                    setType(item.type || 'event');
                    setTitle(item.title || '');
                    setStartDate(item.start_date || (item.event_date ? item.event_date.split('T')[0] : ''));
                    const potentialEndDate = item.end_date || (item.type === 'event' && item.customer_name && item.customer_name.match(/^\d{4}-\d{2}-\d{2}$/) ? item.customer_name : '');
                    setEndDate(potentialEndDate);
                    setTargetAmount(item.target_amount ? String(item.target_amount) : (item.type === 'event' && item.total_amount ? String(item.total_amount) : ''));
                    setClient(item.customer_name || item.client || '');
                    setResponsible(item.responsible || '');
                    setLocation(item.location || '');
                    setStatus(item.status || 'active');
                    setSelectedProducts(Array.isArray(item.items) ? item.items : []);
                }
            } catch (e) {
                console.error('Erro ao carregar evento:', e);
            } finally {
                setLoading(false);
            }
        };

        fetchEventDetails();
    }, [id]);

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

    const handleRemoveProduct = (productId: string | number) => {
        setSelectedProducts(prev => prev.filter(p => p.id !== productId));
    };

    const handleUpdateQuantity = (productId: string | number, delta: number) => {
        setSelectedProducts(prev => prev.map(p => {
            if (p.id === productId) {
                const newQty = Math.max(1, p.quantity + delta);
                return { ...p, quantity: newQty };
            }
            return p;
        }));
    };

    const handleSave = async () => {
        if (!title.trim()) return showWarning('Informe o título da campanha ou orçamento.', 'Atenção');
        if (type === 'event' && !startDate) return showWarning('Informe a data inicial da campanha.', 'Atenção');
        setSaving(true);

        const parsedTarget = parseFloat(targetAmount.replace(/\./g, '').replace(',', '.')) || 0;
        const totalAmount = selectedProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0);

        const baseRecord: any = {
            id,
            type,
            title: title.trim(),
            event_date: startDate || null,
            customer_name: type === 'quote' ? (client.trim() || null) : (endDate || null),
            responsible: responsible.trim() || null,
            location: type === 'quote' ? (location.trim() || null) : null,
            status: status || 'active',
            items: selectedProducts,
            total_amount: type === 'event' ? (parsedTarget || totalAmount) : totalAmount,
            updated_at: new Date().toISOString()
        };

        try {
            const fullRecord = {
                ...baseRecord,
                start_date: startDate || null,
                end_date: endDate || null,
                target_amount: parsedTarget || 0,
            };

            const { error: fullError } = await supabase
                .from('events_quotes')
                .update(fullRecord)
                .eq('id', id);

            if (fullError) {
                if (fullError.code === '42703' || fullError.code === 'PGRST204' || fullError.message?.includes('column')) {
                    const { error: fallbackError } = await supabase
                        .from('events_quotes')
                        .update(baseRecord)
                        .eq('id', id);
                    if (fallbackError) throw fallbackError;
                } else {
                    throw fullError;
                }
            }

            const localData = JSON.parse(localStorage.getItem('rendacafe_local_events') || '[]');
            const updatedLocal = localData.map((e: any) => String(e.id) === String(id) ? { ...e, ...baseRecord } : e);
            localStorage.setItem('rendacafe_local_events', JSON.stringify(updatedLocal));

            showSuccess(`${type === 'event' ? 'Campanha / Evento' : 'Orçamento'} atualizado com sucesso!`, 'Atualizado');
            setIsEditing(false);
        } catch (error: any) {
            console.error('Erro ao atualizar evento:', error);
            showError(`Erro ao atualizar: ${error?.message || 'Erro desconhecido'}.`, 'Erro ao Salvar');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        showConfirm('Deseja realmente remover este item da malinha?', async () => {
            try {
                await supabase.from('events_quotes').delete().eq('id', id);
                
                const localData = JSON.parse(localStorage.getItem('rendacafe_local_events') || '[]');
                const filteredLocal = localData.filter((e: any) => String(e.id) !== String(id));
                localStorage.setItem('rendacafe_local_events', JSON.stringify(filteredLocal));

                showSuccess('Item removido com sucesso.', 'Removido');
                router.push('/dashboard/malinha');
            } catch (e: any) {
                showError('Erro ao remover: ' + e.message, 'Erro ao Remover');
            }
        }, 'Remover Registro');
    };

    // Imprimir / PDF
    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const totalAmount = selectedProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0);
        const parsedTarget = parseFloat(targetAmount.replace(/\./g, '').replace(',', '.')) || 0;

        const html = `
            <html>
                <head>
                    <title>${title} - ${type === 'event' ? 'Campanha / Evento' : 'Orçamento'}</title>
                    <style>
                        body { font-family: sans-serif; padding: 30px; color: #171717; }
                        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #171717; padding-bottom: 15px; margin-bottom: 20px; }
                        h1 { margin: 0; font-size: 22px; }
                        .meta { font-size: 12px; color: #555; margin-top: 5px; }
                        .badge { background: #f1f1f1; padding: 4px 8px; border-radius: 4px; font-weight: bold; font-size: 10px; }
                        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 25px; background: #fafafa; padding: 15px; border-radius: 8px; font-size: 12px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 12px; }
                        th, td { border: 1px solid #eee; padding: 10px; text-align: left; }
                        th { background: #171717; color: white; font-weight: bold; }
                        .total { text-align: right; font-size: 16px; font-weight: bold; margin-top: 20px; }
                        .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #888; border-top: 1px solid #eee; padding-top: 15px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div>
                            <h1>${title}</h1>
                            <div class="meta">
                                ${type === 'event' 
                                    ? `Período: ${startDate ? new Date(startDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não informada'} até ${endDate ? new Date(endDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Indeterminado'}`
                                    : `Data do Orçamento: ${startDate ? new Date(startDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não informada'}`
                                } | ID: ${id}
                            </div>
                        </div>
                        <div>
                            <span class="badge">${type === 'event' ? 'CAMPANHA / EVENTO' : 'ORÇAMENTO'}</span>
                        </div>
                    </div>

                    <div class="grid">
                        ${type === 'event' ? `
                            <div><strong>Data Inicial:</strong> ${startDate ? new Date(startDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não informada'}</div>
                            <div><strong>Data Final:</strong> ${endDate ? new Date(endDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não informada'}</div>
                            <div><strong>Meta da Campanha:</strong> ${parsedTarget > 0 ? parsedTarget.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Não definida'}</div>
                            <div><strong>Responsável:</strong> ${responsible || 'Não informado'}</div>
                        ` : `
                            <div><strong>Cliente:</strong> ${client || 'Não informado'}</div>
                            <div><strong>Responsável:</strong> ${responsible || 'Não informado'}</div>
                            <div><strong>Local:</strong> ${location || 'Não informado'}</div>
                            <div><strong>Status:</strong> ${status === 'active' ? 'Ativo' : 'Inativo'}</div>
                        `}
                    </div>

                    <h3>Peças e Produtos Anexados</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Produto</th>
                                <th style="text-align: center;">Qtd</th>
                                <th style="text-align: right;">Preço Un.</th>
                                <th style="text-align: right;">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${selectedProducts.map(p => `
                                <tr>
                                    <td>${p.name}</td>
                                    <td style="text-align: center;">${p.quantity}</td>
                                    <td style="text-align: right;">R$ ${Number(p.price).toFixed(2)}</td>
                                    <td style="text-align: right;">R$ ${(p.price * p.quantity).toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>

                    <div class="total">
                        Total Estimado de Peças: R$ ${totalAmount.toFixed(2)}
                    </div>

                    <div class="footer">
                        Documento gerado por Limãozinho Kids - Sistema de Gestão Inteligente
                    </div>

                    <script>window.print();</script>
                </body>
            </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
    };

    // Enviar no WhatsApp
    const handleShareWhatsApp = () => {
        const totalAmount = selectedProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0);
        const parsedTarget = parseFloat(targetAmount.replace(/\./g, '').replace(',', '.')) || 0;
        let msg = `✨ *${type === 'event' ? 'DETALHES DA CAMPANHA / EVENTO' : 'RESUMO DO ORÇAMENTO'}* ✨\n\n`;
        msg += `📌 *Título:* ${title}\n`;
        if (type === 'event') {
            if (startDate) msg += `📅 *Início:* ${new Date(startDate + 'T00:00:00').toLocaleDateString('pt-BR')}\n`;
            if (endDate) msg += `🏁 *Término:* ${new Date(endDate + 'T00:00:00').toLocaleDateString('pt-BR')}\n`;
            if (parsedTarget > 0) msg += `🎯 *Meta:* ${parsedTarget.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n`;
            if (responsible) msg += `👤 *Responsável:* ${responsible}\n\n`;
        } else {
            if (client) msg += `👤 *Cliente:* ${client}\n`;
            if (startDate) msg += `📅 *Data:* ${new Date(startDate + 'T00:00:00').toLocaleDateString('pt-BR')}\n`;
            if (location) msg += `📍 *Local:* ${location}\n\n`;
        }
        
        if (selectedProducts.length > 0) {
            msg += `🛍️ *PEÇAS INCLUÍDAS:*\n`;
            selectedProducts.forEach(p => {
                msg += `• ${p.quantity}x ${p.name} - R$ ${Number(p.price).toFixed(2)} un\n`;
            });
            msg += `\n💲 *Valor Total de Peças:* ${totalAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n\n`;
        }
        msg += `Qualquer dúvida estamos à disposição! 🍋`;

        const encoded = encodeURIComponent(msg);
        window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-400 gap-2">
                <Loader2 className="animate-spin text-neutral-500" size={32} />
                <span className="text-xs font-medium">Carregando detalhes...</span>
            </div>
        );
    }

    const totalAmount = selectedProducts.reduce((acc, p) => acc + (p.price * p.quantity), 0);
    const totalItems = selectedProducts.reduce((acc, p) => acc + p.quantity, 0);

    return (
        <div className="max-w-4xl mx-auto pb-20 space-y-6">
            {/* Top Bar Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full text-neutral-600">
                        <ArrowLeft size={22} />
                    </button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold text-neutral-900">{title || 'Sem título'}</h1>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${type === 'event' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                {type === 'event' ? 'Campanha / Evento' : 'Orçamento'}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${status === 'active' ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'}`}>
                                {status === 'active' ? 'Ativo' : 'Inativo'}
                            </span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5">ID do registro: {id}</p>
                    </div>
                </div>

                {/* Header Action Buttons */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={handlePrint}
                        className="p-2.5 text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors border border-neutral-200 flex items-center gap-1.5 text-xs font-bold"
                        title="Imprimir ou Salvar PDF"
                    >
                        <Printer size={16} /> <span className="hidden sm:inline">Imprimir / PDF</span>
                    </button>

                    <button
                        onClick={handleShareWhatsApp}
                        className="p-2.5 bg-green-50 text-green-700 hover:bg-green-100 rounded-xl transition-colors border border-green-200 flex items-center gap-1.5 text-xs font-bold"
                        title="Enviar via WhatsApp"
                    >
                        <MessageCircle size={16} /> <span className="hidden sm:inline">WhatsApp</span>
                    </button>

                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`p-2.5 rounded-xl transition-all flex items-center gap-1.5 text-xs font-bold border ${
                            isEditing ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white text-neutral-800 border-neutral-200 hover:bg-neutral-50'
                        }`}
                    >
                        {isEditing ? <Eye size={16} /> : <Edit3 size={16} />}
                        <span>{isEditing ? 'Ver Detalhes' : 'Editar'}</span>
                    </button>

                    <button
                        onClick={handleDelete}
                        className="p-2.5 text-red-600 hover:bg-red-50 rounded-xl transition-colors border border-red-100"
                        title="Excluir item"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            {/* MODO 1: TELA DE DETALHES VISUAIS (VIEW MODE) */}
            {!isEditing ? (
                <div className="space-y-6 animate-in fade-in duration-200">
                    {/* Informações Básicas Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {type === 'event' ? (
                            <>
                                <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-xs space-y-1">
                                    <div className="flex items-center gap-2 text-neutral-400">
                                        <Calendar size={16} />
                                        <span className="text-[10px] font-bold uppercase">Data Inicial</span>
                                    </div>
                                    <p className="font-bold text-neutral-900 text-sm">
                                        {startDate ? new Date(startDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não informada'}
                                    </p>
                                </div>

                                <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-xs space-y-1">
                                    <div className="flex items-center gap-2 text-neutral-400">
                                        <Calendar size={16} />
                                        <span className="text-[10px] font-bold uppercase">Data Final</span>
                                    </div>
                                    <p className="font-bold text-neutral-900 text-sm">
                                        {endDate ? new Date(endDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não informada'}
                                    </p>
                                </div>

                                <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-xs space-y-1">
                                    <div className="flex items-center gap-2 text-neutral-400">
                                        <Target size={16} className="text-[#25D366]" />
                                        <span className="text-[10px] font-bold uppercase">Meta / Objetivo</span>
                                    </div>
                                    <p className="font-bold text-neutral-900 text-sm">
                                        {Number(targetAmount) > 0 ? Number(targetAmount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : 'Sem meta definida'}
                                    </p>
                                </div>

                                <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-xs space-y-1">
                                    <div className="flex items-center gap-2 text-neutral-400">
                                        <ShieldCheck size={16} />
                                        <span className="text-[10px] font-bold uppercase">Responsável</span>
                                    </div>
                                    <p className="font-bold text-neutral-900 text-sm">{responsible || 'Não informado'}</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-xs space-y-1">
                                    <div className="flex items-center gap-2 text-neutral-400">
                                        <User size={16} />
                                        <span className="text-[10px] font-bold uppercase">Cliente</span>
                                    </div>
                                    <p className="font-bold text-neutral-900 text-sm">{client || 'Não informado'}</p>
                                </div>

                                <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-xs space-y-1">
                                    <div className="flex items-center gap-2 text-neutral-400">
                                        <ShieldCheck size={16} />
                                        <span className="text-[10px] font-bold uppercase">Responsável</span>
                                    </div>
                                    <p className="font-bold text-neutral-900 text-sm">{responsible || 'Não informado'}</p>
                                </div>

                                <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-xs space-y-1">
                                    <div className="flex items-center gap-2 text-neutral-400">
                                        <Calendar size={16} />
                                        <span className="text-[10px] font-bold uppercase">Data</span>
                                    </div>
                                    <p className="font-bold text-neutral-900 text-sm">
                                        {startDate ? new Date(startDate + 'T00:00:00').toLocaleDateString('pt-BR') : 'Não informada'}
                                    </p>
                                </div>

                                <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-xs space-y-1">
                                    <div className="flex items-center gap-2 text-neutral-400">
                                        <MapPin size={16} />
                                        <span className="text-[10px] font-bold uppercase">Local / Endereço</span>
                                    </div>
                                    <p className="font-bold text-neutral-900 text-sm truncate">{location || 'Não informado'}</p>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Tabela de Produtos Anexados */}
                    <div className="bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
                        <div className="p-5 border-b border-neutral-100 flex items-center justify-between">
                            <div>
                                <h2 className="font-bold text-neutral-900 text-base flex items-center gap-2">
                                    <ShoppingBag size={20} className="text-neutral-700" /> Peças e Produtos Anexados
                                </h2>
                                <p className="text-xs text-neutral-400">{totalItems} peças incluídas nesta malinha/orçamento</p>
                            </div>

                            <span className="text-lg font-black text-neutral-900">
                                {totalAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </span>
                        </div>

                        {selectedProducts.length === 0 ? (
                            <div className="p-12 text-center text-neutral-400 text-xs">
                                Nenhuma peça ou produto foi vinculado a este registro ainda.
                            </div>
                        ) : (
                            <div className="divide-y divide-neutral-100">
                                {selectedProducts.map((p, idx) => (
                                    <div key={idx} className="p-4 flex items-center justify-between gap-4 hover:bg-neutral-50/50 transition-colors">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 rounded-xl bg-neutral-100 border border-neutral-200 flex items-center justify-center shrink-0 overflow-hidden">
                                                {p.image_url ? (
                                                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <ShoppingBag size={18} className="text-neutral-400" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="font-bold text-neutral-900 text-xs truncate">{p.name}</h4>
                                                <p className="text-[10px] text-neutral-400 font-semibold mt-0.5">
                                                    Preço Un.: {Number(p.price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6 shrink-0 text-right">
                                            <div>
                                                <span className="text-[10px] font-bold text-neutral-400 uppercase block">Qtd</span>
                                                <span className="font-extrabold text-neutral-900 text-xs">{p.quantity} un</span>
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-bold text-neutral-400 uppercase block">Subtotal</span>
                                                <span className="font-black text-neutral-900 text-xs">
                                                    {(p.price * p.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                /* MODO 2: TELA DE EDIÇÃO (EDIT MODE) */
                <div className="grid gap-8 lg:grid-cols-3 animate-in fade-in duration-200">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
                            <h2 className="font-bold text-lg text-neutral-900">
                                Editar Informações da {type === 'event' ? 'Campanha' : 'Proposta'}
                            </h2>

                            <div>
                                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                                    Título / Nome da {type === 'event' ? 'Campanha / Evento' : 'Proposta'}
                                </label>
                                <input
                                    className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-[#25D366]"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                />
                            </div>

                            {type === 'event' ? (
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
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-neutral-700 mb-1">Data</label>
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
                                            value={responsible}
                                            onChange={e => setResponsible(e.target.value)}
                                        />
                                    </div>

                                    {/* Endereço / Local apenas para Orçamentos */}
                                    <div className="space-y-3 p-4 bg-neutral-50 rounded-xl border border-neutral-200/80">
                                        <div className="flex items-center justify-between">
                                            <label className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                                                <MapPin size={15} className="text-[#25D366]" /> Local / Endereço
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

                            <div className="flex items-center gap-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="active"
                                    checked={status === 'inactive'}
                                    onChange={(e) => setStatus(e.target.checked ? 'inactive' : 'active')}
                                    className="w-4 h-4 text-neutral-900 rounded focus:ring-neutral-900"
                                />
                                <label htmlFor="active" className="text-xs font-semibold text-neutral-700 select-none cursor-pointer">
                                    Marcar como Inativo / Cancelado
                                </label>
                            </div>
                        </div>

                        {/* Products Editing Card */}
                        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs space-y-4">
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="font-bold text-lg text-neutral-900">Editar Produtos Anexados</h2>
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
                                    <p>Nenhum produto selecionado.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {selectedProducts.map(item => (
                                        <div key={item.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-xl border border-neutral-100">
                                            <div>
                                                <p className="font-bold text-xs text-neutral-900">{item.name}</p>
                                                <p className="text-[10px] text-neutral-500 font-semibold">
                                                    {Number(item.price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} un.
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

                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs sticky top-6 space-y-5">
                            <h2 className="font-bold text-lg text-neutral-900 border-b border-neutral-100 pb-2">Resumo</h2>

                            <div className="space-y-2">
                                <div className="flex justify-between text-xs">
                                    <span className="text-neutral-500">Qtd Peças</span>
                                    <span className="font-bold text-neutral-900">{totalItems} itens</span>
                                </div>
                                <div className="flex justify-between text-sm font-black text-neutral-900 pt-3 border-t border-neutral-100">
                                    <span>Total Estimado</span>
                                    <span>
                                        {totalAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={handleSave}
                                disabled={!title.trim() || saving}
                                className="w-full bg-neutral-900 text-white py-3 rounded-xl font-bold text-xs hover:bg-black disabled:opacity-50 flex items-center justify-center gap-2 shadow-md transition-all"
                            >
                                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                                {saving ? 'Salvando...' : 'Salvar Alterações'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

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
