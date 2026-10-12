import { useState, useEffect } from 'react';
import { X, Calendar, DollarSign, Tag, Clock, CheckCircle, Landmark, Building2, FileText, ChevronDown } from 'lucide-react';
import { useFinance, Transaction } from '@/components/providers/FinanceProvider';
import Select from '@/components/ui/Select';

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'income' | 'expense';
    initialData?: Transaction | null;
}

export function TransactionModal({ isOpen, onClose, type, initialData }: TransactionModalProps) {
    const { 
        addTransaction, 
        updateTransaction, 
        bankAccounts, 
        costCenters, 
        chartOfAccounts 
    } = useFinance();

    const [formData, setFormData] = useState({
        description: initialData?.description || '',
        amount: initialData?.amount?.toString() || '',
        category: initialData?.category || '',
        chart_account_id: initialData?.chart_account_id || '',
        cost_center_id: initialData?.cost_center_id || '',
        account_id: initialData?.account_id || '',
        date: initialData?.date ? initialData.date.split('T')[0] : new Date().toISOString().split('T')[0],
        due_date: initialData?.due_date ? initialData.due_date.split('T')[0] : '',
        document_number: initialData?.document_number || '',
        status: initialData?.status || 'paid',
        recurrence: initialData?.recurrence || 'none',
        customerName: initialData?.customerName || initialData?.customer_name || ''
    });

    // Reset form when initialData changes
    useEffect(() => {
        if (initialData) {
            setFormData({
                description: initialData.description || '',
                amount: initialData.amount ? initialData.amount.toString() : '',
                category: initialData.category || '',
                chart_account_id: initialData.chart_account_id || '',
                cost_center_id: initialData.cost_center_id || '',
                account_id: initialData.account_id || '',
                date: initialData.date ? initialData.date.split('T')[0] : new Date().toISOString().split('T')[0],
                due_date: initialData.due_date ? initialData.due_date.split('T')[0] : '',
                document_number: initialData.document_number || '',
                status: initialData.status || 'paid',
                recurrence: initialData.recurrence || 'none',
                customerName: initialData.customerName || initialData.customer_name || ''
            });
        } else {
            // Default first active bank account if available
            const defaultAcc = bankAccounts.find(a => a.is_active)?.id || '';
            setFormData({
                description: '',
                amount: '',
                category: '',
                chart_account_id: '',
                cost_center_id: '',
                account_id: defaultAcc,
                date: new Date().toISOString().split('T')[0],
                due_date: '',
                document_number: '',
                status: 'paid',
                recurrence: 'none',
                customerName: ''
            });
        }
    }, [initialData, isOpen, bankAccounts]);

    if (!isOpen) return null;

    // Filter chart of accounts by type (or show all if empty)
    const filteredChartAccounts = chartOfAccounts.filter(ca => {
        if (type === 'income') return ca.type === 'income';
        return ca.type === 'expense' || ca.type === 'cost';
    });

    const handleChartAccountChange = (chartId: string) => {
        const item = chartOfAccounts.find(c => c.id === chartId);
        setFormData(prev => ({
            ...prev,
            chart_account_id: chartId,
            cost_center_id: item?.cost_center_id ? item.cost_center_id : prev.cost_center_id,
            category: item ? (item.category_group ? `${item.category_group} - ${item.name}` : item.name) : prev.category
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const transactionData = {
            description: formData.description,
            amount: Number(formData.amount),
            type,
            category: formData.category || 'Outros',
            chart_account_id: formData.chart_account_id || undefined,
            cost_center_id: formData.cost_center_id || undefined,
            account_id: formData.account_id || undefined,
            date: formData.date,
            due_date: formData.due_date || undefined,
            document_number: formData.document_number || undefined,
            status: formData.status as 'paid' | 'pending',
            recurrence: formData.recurrence as 'none' | 'monthly' | 'weekly',
            customerName: formData.customerName,
        };

        if (initialData) {
            await updateTransaction(initialData.id, transactionData);
        } else {
            await addTransaction(transactionData);
        }

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className={`p-5 border-b border-neutral-100 flex justify-between items-center ${type === 'income' ? 'bg-emerald-50/50' : 'bg-rose-50/50'}`}>
                    <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-base ${type === 'income' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                            {type === 'income' ? '+' : '-'}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-neutral-900 leading-tight">
                                {initialData ? 'Editar Lançamento' : (type === 'income' ? 'Nova Receita' : 'Nova Despesa')}
                            </h3>
                            <p className="text-xs text-neutral-500">
                                {type === 'income' ? 'Entrada financeira no caixa/banco' : 'Saída financeira ou agendamento de conta'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 p-1.5 rounded-lg hover:bg-white/80 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
                    {/* Descrição */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Descrição *</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm transition-all"
                            placeholder={type === 'income' ? 'Ex: Venda no balcão, Serviços, Ajuste' : 'Ex: Fornecedor de Roupas, Aluguel, Luz'}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    {/* Valor e Data */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Valor (R$) *</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3.5 top-3 text-neutral-400" size={16} />
                                <input
                                    type="number"
                                    required
                                    step="0.01"
                                    min="0.01"
                                    className="w-full pl-9 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm font-semibold text-neutral-900 transition-all"
                                    placeholder="0,00"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Data de Competência *</label>
                            <div className="relative">
                                <Calendar className="absolute left-3.5 top-3 text-neutral-400" size={16} />
                                <input
                                    type="date"
                                    required
                                    className="w-full pl-9 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm transition-all"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status e Vencimento */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Status *</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, status: 'paid' })}
                                    className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                                        formData.status === 'paid'
                                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                            : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                                    }`}
                                >
                                    {type === 'income' ? 'Recebido' : 'Pago'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, status: 'pending' })}
                                    className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                                        formData.status === 'pending'
                                            ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                                            : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                                    }`}
                                >
                                    Agendado / Pendente
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Data de Vencimento</label>
                            <div className="relative">
                                <Clock className="absolute left-3.5 top-3 text-neutral-400" size={16} />
                                <input
                                    type="date"
                                    className="w-full pl-9 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm transition-all"
                                    value={formData.due_date}
                                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                    placeholder="Opcional"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Conta Bancária / Caixa */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Landmark size={14} className="text-neutral-500" />
                            Conta Bancária / Caixa
                        </label>
                        {bankAccounts.length === 0 ? (
                            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
                                Nenhuma conta bancária cadastrada ainda. Você pode cadastrar na aba <b>Bancos & Caixas</b>.
                            </p>
                        ) : (
                            <div className="relative">
                                <select
                                    value={formData.account_id}
                                    onChange={(e) => setFormData({ ...formData, account_id: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm appearance-none pr-8 transition-all"
                                >
                                    <option value="">Selecione uma conta (Opcional)</option>
                                    {bankAccounts.filter(a => a.is_active).map(acc => (
                                        <option key={acc.id} value={acc.id}>
                                            {acc.name} ({acc.bank_name || acc.type})
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-3 text-neutral-400 pointer-events-none" size={16} />
                            </div>
                        )}
                    </div>

                    {/* Plano de Contas */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Tag size={14} className="text-neutral-500" />
                            Plano de Contas (Classificação Contábil)
                        </label>
                        {filteredChartAccounts.length > 0 ? (
                            <div className="relative">
                                <select
                                    value={formData.chart_account_id}
                                    onChange={(e) => handleChartAccountChange(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm appearance-none pr-8 transition-all"
                                >
                                    <option value="">Selecione do Plano de Contas</option>
                                    {filteredChartAccounts.map(ca => (
                                        <option key={ca.id} value={ca.id}>
                                            {ca.code ? `[${ca.code}] ` : ''}{ca.name} {ca.category_group ? `(${ca.category_group})` : ''}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-3 text-neutral-400 pointer-events-none" size={16} />
                            </div>
                        ) : (
                            <div>
                                <input
                                    type="text"
                                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm transition-all"
                                    placeholder="Ex: Fornecedores, Aluguel, Vendas, Salários"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                />
                                <span className="text-[11px] text-neutral-400 mt-1 block">
                                    Dica: Cadastre itens na aba <b>Plano de Contas</b> para seleção rápida.
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Centro de Custos */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Building2 size={14} className="text-neutral-500" />
                            Centro de Custos (Opcional)
                        </label>
                        {costCenters.length > 0 ? (
                            <div className="relative">
                                <select
                                    value={formData.cost_center_id}
                                    onChange={(e) => setFormData({ ...formData, cost_center_id: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm appearance-none pr-8 transition-all"
                                >
                                    <option value="">Nenhum centro de custo</option>
                                    {costCenters.filter(c => c.is_active).map(cc => (
                                        <option key={cc.id} value={cc.id}>
                                            {cc.code ? `[${cc.code}] ` : ''}{cc.name}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-3 text-neutral-400 pointer-events-none" size={16} />
                            </div>
                        ) : (
                            <p className="text-xs text-neutral-400">
                                Nenhum centro de custo cadastrado. Cadastre na aba <b>Centros de Custo</b>.
                            </p>
                        )}
                    </div>

                    {/* Cliente / Fornecedor & Nº Documento */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">
                                {type === 'income' ? 'Cliente / Origem' : 'Fornecedor / Favorecido'}
                            </label>
                            <input
                                type="text"
                                className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm transition-all"
                                placeholder="Nome da pessoa ou empresa"
                                value={formData.customerName}
                                onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                                <FileText size={13} className="text-neutral-500" />
                                Nº Doc / NF (Opcional)
                            </label>
                            <input
                                type="text"
                                className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm transition-all"
                                placeholder="Ex: NF 1042, Boleto 883"
                                value={formData.document_number}
                                onChange={(e) => setFormData({ ...formData, document_number: e.target.value })}
                            />
                        </div>
                    </div>
                </form>

                {/* Footer */}
                <div className="p-4 border-t border-neutral-100 bg-neutral-50/70 flex justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 text-xs font-bold text-neutral-700 hover:bg-neutral-200/80 rounded-xl transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        className={`px-5 py-2.5 text-xs font-bold text-white rounded-xl shadow-sm transition-all ${
                            type === 'income' 
                                ? 'bg-emerald-600 hover:bg-emerald-700' 
                                : 'bg-rose-600 hover:bg-rose-700'
                        }`}
                    >
                        {initialData ? 'Salvar Alterações' : (type === 'income' ? 'Confirmar Receita' : 'Confirmar Despesa')}
                    </button>
                </div>
            </div>
        </div>
    );
}
