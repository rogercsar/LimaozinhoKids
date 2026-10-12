import { useState } from 'react';
import { 
    Tag, 
    Plus, 
    Pencil, 
    Trash2, 
    TrendingUp, 
    TrendingDown, 
    Search, 
    X, 
    Layers, 
    DollarSign,
    CheckCircle2,
    Building2
} from 'lucide-react';
import { useFinance, ChartOfAccount } from '@/components/providers/FinanceProvider';
import { useFeedback } from '@/components/ui/FeedbackModal';

const standardGroups = [
    'Receitas de Vendas',
    'Outras Receitas',
    'Custos de Mercadorias (CMV)',
    'Despesas Administrativas',
    'Despesas com Pessoal & Pró-Labore',
    'Despesas Comerciais & Marketing',
    'Despesas Financeiras & Taxas',
    'Impostos & Tributos',
    'Investimentos & Outros'
];

export function ChartOfAccountsTab() {
    const { 
        chartOfAccounts, 
        costCenters,
        transactions, 
        addChartAccount, 
        updateChartAccount, 
        deleteChartAccount 
    } = useFinance();
    const { confirm, toast } = useFeedback();

    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState<'all' | 'income' | 'cost' | 'expense'>('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<ChartOfAccount | null>(null);

    const [formData, setFormData] = useState<{
        code: string;
        name: string;
        type: ChartOfAccount['type'];
        category_group: string;
        cost_center_id: string;
        is_active: boolean;
    }>({
        code: '',
        name: '',
        type: 'expense',
        category_group: 'Despesas Administrativas',
        cost_center_id: '',
        is_active: true
    });

    const openCreateModal = () => {
        setEditingItem(null);
        setFormData({
            code: '',
            name: '',
            type: 'expense',
            category_group: 'Despesas Administrativas',
            cost_center_id: '',
            is_active: true
        });
        setIsModalOpen(true);
    };

    const openEditModal = (item: ChartOfAccount) => {
        setEditingItem(item);
        setFormData({
            code: item.code || '',
            name: item.name,
            type: item.type,
            category_group: item.category_group || 'Despesas Administrativas',
            cost_center_id: item.cost_center_id || '',
            is_active: item.is_active
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (item: ChartOfAccount) => {
        const ok = await confirm({
            title: 'Excluir Item do Plano de Contas',
            message: `Tem certeza que deseja excluir "${item.name}"? Lançamentos associados a esta categoria manterão seu registro.`,
            confirmText: 'Excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (ok) {
            await deleteChartAccount(item.id);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            toast.warning('Informe o nome da categoria contábil.');
            return;
        }

        const payload = {
            code: formData.code.trim() || undefined,
            name: formData.name.trim(),
            type: formData.type,
            category_group: formData.category_group.trim() || undefined,
            cost_center_id: formData.cost_center_id || undefined,
            is_active: formData.is_active
        };

        if (editingItem) {
            await updateChartAccount(editingItem.id, payload);
        } else {
            await addChartAccount(payload);
        }

        setIsModalOpen(false);
    };

    // Filter items
    const filteredAccounts = chartOfAccounts.filter(item => {
        const matchesType = selectedType === 'all' ? true : item.type === selectedType;
        const matchesSearch = searchTerm === '' || 
            item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.code && item.code.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (item.category_group && item.category_group.toLowerCase().includes(searchTerm.toLowerCase()));
        return matchesType && matchesSearch;
    });

    // Helper: calculate total transacted for a chart account in the current month
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const getAccountMonthTotal = (chartId: string) => {
        return transactions
            .filter(t => t.chart_account_id === chartId && t.status === 'paid' && t.date.startsWith(currentMonth))
            .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    };

    const getAccountUsageCount = (chartId: string) => {
        return transactions.filter(t => t.chart_account_id === chartId).length;
    };

    return (
        <div className="space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-black text-neutral-900 tracking-tight">Plano de Contas Gerencial</h2>
                    <p className="text-xs text-neutral-500">
                        Estrutura padronizada para categorizar todas as receitas, custos (CMV) e despesas da loja
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="px-4 py-2.5 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                >
                    <Plus size={16} />
                    Nova Conta Contábil
                </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white p-4 rounded-2xl border border-neutral-200">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Total de Categorias</p>
                    <p className="text-xl font-black text-neutral-900 mt-1">{chartOfAccounts.length}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-neutral-200">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Receitas (1.x)</p>
                    <p className="text-xl font-black text-emerald-600 mt-1">
                        {chartOfAccounts.filter(a => a.type === 'income').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-neutral-200">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">Custos CMV (2.x)</p>
                    <p className="text-xl font-black text-blue-600 mt-1">
                        {chartOfAccounts.filter(a => a.type === 'cost').length}
                    </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-neutral-200">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600">Despesas (3.x)</p>
                    <p className="text-xl font-black text-rose-600 mt-1">
                        {chartOfAccounts.filter(a => a.type === 'expense').length}
                    </p>
                </div>
            </div>

            {/* Search & Type filter */}
            <div className="bg-white p-3 rounded-2xl border border-neutral-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-2.5 text-neutral-400" size={16} />
                    <input
                        type="text"
                        placeholder="Buscar por código, nome ou grupo contábil..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all"
                    />
                </div>

                <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
                    {[
                        { id: 'all', label: 'Todos' },
                        { id: 'income', label: 'Receitas' },
                        { id: 'cost', label: 'Custos CMV' },
                        { id: 'expense', label: 'Despesas' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setSelectedType(tab.id as any)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap transition-colors ${
                                selectedType === tab.id
                                    ? 'bg-neutral-900 text-white'
                                    : 'text-neutral-600 hover:bg-neutral-100'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* List / Table */}
            <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
                {filteredAccounts.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto mb-3">
                            <Layers size={24} />
                        </div>
                        <h3 className="text-base font-bold text-neutral-900 mb-1">Nenhuma conta encontrada</h3>
                        <p className="text-xs text-neutral-500 max-w-sm mx-auto mb-4">
                            Cadastre seu plano de contas para organizar o demonstrativo de resultado (DRE) da sua loja.
                        </p>
                        <button
                            onClick={openCreateModal}
                            className="px-4 py-2 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-colors inline-flex items-center gap-2"
                        >
                            <Plus size={16} /> Cadastrar Nova Conta
                        </button>
                    </div>
                ) : (
                    <div className="divide-y divide-neutral-100">
                        {filteredAccounts.map((account) => {
                            const monthTotal = getAccountMonthTotal(account.id);
                            const usageCount = getAccountUsageCount(account.id);
                            const linkedCostCenter = costCenters.find(cc => cc.id === account.cost_center_id);

                            const typeConfig = {
                                income: { label: 'Receita', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                                cost: { label: 'Custo CMV', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
                                expense: { label: 'Despesa', badge: 'bg-rose-50 text-rose-700 border-rose-200' }
                            }[account.type];

                            return (
                                <div 
                                    key={account.id} 
                                    className="p-4 hover:bg-neutral-50/80 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-700 flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                                            {account.code || '•'}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h4 className="text-sm font-bold text-neutral-900">{account.name}</h4>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeConfig.badge}`}>
                                                    {typeConfig.label}
                                                </span>
                                                {linkedCostCenter && (
                                                    <span className="inline-flex items-center gap-1 text-[10px] bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded-full border border-neutral-200 font-medium">
                                                        <Building2 size={10} className="text-neutral-500" /> {linkedCostCenter.name}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-neutral-500 mt-0.5">
                                                Grupo: <span className="font-medium text-neutral-700">{account.category_group || 'Geral'}</span>
                                                {usageCount > 0 && (
                                                    <span className="ml-2 text-neutral-400">• {usageCount} lançamento{usageCount > 1 ? 's' : ''}</span>
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-neutral-100">
                                        <div className="text-right">
                                            <p className="text-[10px] uppercase font-bold text-neutral-400">Total este mês</p>
                                            <p className={`text-sm font-black ${
                                                account.type === 'income' ? 'text-emerald-600' : 'text-neutral-900'
                                            }`}>
                                                R$ {monthTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openEditModal(account)}
                                                className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                                                title="Editar conta"
                                            >
                                                <Pencil size={15} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(account)}
                                                className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                title="Excluir conta"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Modal de Criação / Edição */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
                        <div className="p-5 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/70">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
                                    <Tag size={18} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-neutral-900 leading-tight">
                                        {editingItem ? 'Editar Conta Contábil' : 'Nova Conta no Plano de Contas'}
                                    </h3>
                                    <p className="text-xs text-neutral-500">Defina a classificação para o DRE</p>
                                </div>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-neutral-400 hover:text-neutral-600 p-1.5 rounded-lg hover:bg-neutral-100 transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div className="grid grid-cols-3 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Código</label>
                                    <input
                                        type="text"
                                        placeholder="Ex: 1.01"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm font-mono"
                                    />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Tipo de Conta (Natureza) *</label>
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value as ChartOfAccount['type'] })}
                                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm font-medium"
                                    >
                                        <option value="income">Receita (Entrada)</option>
                                        <option value="cost">Custo Direto (CMV Mercadorias)</option>
                                        <option value="expense">Despesa Operacional</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Nome da Conta / Categoria *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ex: Venda de Vestidos & Conjuntos, Aluguel do Ponto"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                />
                            </div>

                            {/* Centro de Custo Vinculado */}
                            <div>
                                <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                                    <span className="flex items-center gap-1.5">
                                        <Building2 size={13} className="text-neutral-500" />
                                        Centro de Custo
                                    </span>
                                    <span className="text-[10px] text-neutral-400 font-normal lowercase">opcional</span>
                                </label>
                                <select
                                    value={formData.cost_center_id}
                                    onChange={(e) => setFormData({ ...formData, cost_center_id: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                >
                                    <option value="">Nenhum centro vinculado (Geral / Compartilhado)</option>
                                    {costCenters.map(cc => (
                                        <option key={cc.id} value={cc.id}>
                                            {cc.code ? `[${cc.code}] ` : ''}{cc.name}
                                        </option>
                                    ))}
                                </select>
                                {costCenters.length === 0 && (
                                    <span className="text-[11px] text-amber-600 mt-1 block">
                                        Nenhum centro de custo cadastrado. Cadastre na aba <b>Centros de Custo</b>.
                                    </span>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Grupo Contábil</label>
                                <div className="space-y-2">
                                    <input
                                        type="text"
                                        placeholder="Ex: Despesas Administrativas"
                                        list="group-suggestions"
                                        value={formData.category_group}
                                        onChange={(e) => setFormData({ ...formData, category_group: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                    />
                                    <datalist id="group-suggestions">
                                        {standardGroups.map(grp => (
                                            <option key={grp} value={grp} />
                                        ))}
                                    </datalist>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-neutral-100 flex justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-colors shadow-sm"
                                >
                                    {editingItem ? 'Salvar Alterações' : 'Criar Conta'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
