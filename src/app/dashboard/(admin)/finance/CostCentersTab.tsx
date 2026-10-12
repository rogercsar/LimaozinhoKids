import { useState } from 'react';
import { 
    Building2, 
    Plus, 
    Pencil, 
    Trash2, 
    TrendingUp, 
    TrendingDown, 
    DollarSign, 
    X, 
    PieChart, 
    Store, 
    Globe, 
    Briefcase,
    Sparkles
} from 'lucide-react';
import { useFinance, CostCenter } from '@/components/providers/FinanceProvider';
import { useFeedback } from '@/components/ui/FeedbackModal';

export function CostCentersTab() {
    const { 
        costCenters, 
        transactions, 
        addCostCenter, 
        updateCostCenter, 
        deleteCostCenter 
    } = useFinance();
    const { confirm, toast } = useFeedback();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCenter, setEditingCenter] = useState<CostCenter | null>(null);

    const [formData, setFormData] = useState<{
        code: string;
        name: string;
        description: string;
        is_active: boolean;
    }>({
        code: '',
        name: '',
        description: '',
        is_active: true
    });

    const openCreateModal = () => {
        setEditingCenter(null);
        setFormData({
            code: '',
            name: '',
            description: '',
            is_active: true
        });
        setIsModalOpen(true);
    };

    const openEditModal = (center: CostCenter) => {
        setEditingCenter(center);
        setFormData({
            code: center.code || '',
            name: center.name,
            description: center.description || '',
            is_active: center.is_active
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (center: CostCenter) => {
        const ok = await confirm({
            title: 'Excluir Centro de Custos',
            message: `Tem certeza que deseja excluir o centro "${center.name}"? Lançamentos vinculados permanecerão intactos.`,
            confirmText: 'Excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (ok) {
            await deleteCostCenter(center.id);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            toast.warning('Informe o nome do centro de custos.');
            return;
        }

        const payload = {
            code: formData.code.trim() || undefined,
            name: formData.name.trim(),
            description: formData.description.trim() || undefined,
            is_active: formData.is_active
        };

        if (editingCenter) {
            await updateCostCenter(editingCenter.id, payload);
        } else {
            await addCostCenter(payload);
        }

        setIsModalOpen(false);
    };

    // Calculate metrics per Cost Center
    const currentMonth = new Date().toISOString().slice(0, 7);
    const getCenterMetrics = (centerId: string) => {
        const centerTrans = transactions.filter(t => t.cost_center_id === centerId && t.status === 'paid');
        const income = centerTrans.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount || 0), 0);
        const expense = centerTrans.filter(t => t.type === 'expense' || (t.type as string) === 'cost').reduce((sum, t) => sum + Number(t.amount || 0), 0);
        const balance = income - expense;
        const count = centerTrans.length;

        return { income, expense, balance, count };
    };

    return (
        <div className="space-y-6">
            {/* Header info */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-black text-neutral-900 tracking-tight">Centros de Custos & Departamentos</h2>
                    <p className="text-xs text-neutral-500">
                        Acompanhe a rentabilidade e o custo de cada operação: Loja Física, Catálogo, Malinha e Administrativo
                    </p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="px-4 py-2.5 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
                >
                    <Plus size={16} />
                    Novo Centro de Custo
                </button>
            </div>

            {/* Cost Centers Grid */}
            {costCenters.length === 0 ? (
                <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center shadow-sm">
                    <div className="w-16 h-16 rounded-2xl bg-neutral-100 text-neutral-400 flex items-center justify-center mx-auto mb-4">
                        <Building2 size={28} />
                    </div>
                    <h3 className="text-base font-bold text-neutral-900 mb-1">Nenhum centro de custo cadastrado</h3>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto mb-6">
                        Crie centros como "Loja Física", "E-commerce / Catálogo Online", "Malinha Delivery" ou "Administrativo" para ver a lucratividade isolada de cada canal.
                    </p>
                    <button
                        onClick={openCreateModal}
                        className="px-4 py-2 text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 rounded-xl transition-colors inline-flex items-center gap-2"
                    >
                        <Plus size={16} /> Criar Primeiro Centro de Custo
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {costCenters.map((center) => {
                        const { income, expense, balance, count } = getCenterMetrics(center.id);

                        return (
                            <div 
                                key={center.id}
                                className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-10 h-10 rounded-xl bg-neutral-100 text-neutral-700 font-mono font-bold text-xs flex items-center justify-center">
                                                {center.code || <Building2 size={18} />}
                                            </div>
                                            <div>
                                                <h3 className="text-base font-black text-neutral-900 leading-tight">
                                                    {center.name}
                                                </h3>
                                                <span className="text-[11px] text-neutral-400">
                                                    {count} lançamento{count === 1 ? '' : 's'} vinculados
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openEditModal(center)}
                                                className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                                                title="Editar"
                                            >
                                                <Pencil size={15} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(center)}
                                                className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                title="Excluir"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>

                                    {center.description && (
                                        <p className="text-xs text-neutral-500 mb-4 bg-neutral-50 rounded-xl p-2.5">
                                            {center.description}
                                        </p>
                                    )}

                                    {/* Breakdown */}
                                    <div className="grid grid-cols-2 gap-2 my-4">
                                        <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-2.5">
                                            <p className="text-[10px] uppercase font-bold text-emerald-700">Receitas</p>
                                            <p className="text-sm font-black text-emerald-700 mt-0.5">
                                                R$ {income.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </p>
                                        </div>
                                        <div className="bg-rose-50/60 border border-rose-100 rounded-xl p-2.5">
                                            <p className="text-[10px] uppercase font-bold text-rose-700">Despesas</p>
                                            <p className="text-sm font-black text-rose-700 mt-0.5">
                                                R$ {expense.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                                    <p className="text-xs font-bold text-neutral-500">Resultado Líquido</p>
                                    <p className={`text-base font-black ${balance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                                        {balance >= 0 ? '+' : ''} R$ {balance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal de Criação / Edição */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
                        <div className="p-5 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/70">
                            <div className="flex items-center gap-2.5">
                                <div className="w-9 h-9 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
                                    <Building2 size={18} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-neutral-900 leading-tight">
                                        {editingCenter ? 'Editar Centro de Custo' : 'Novo Centro de Custo'}
                                    </h3>
                                    <p className="text-xs text-neutral-500">Unidade de negócio ou departamento</p>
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
                                        placeholder="Ex: CC-01"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        className="w-full px-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm font-mono"
                                    />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Nome do Centro *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Ex: Loja Física, Catálogo Online, Malinha"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Descrição (Opcional)</label>
                                <textarea
                                    rows={3}
                                    placeholder="Ex: Custos e vendas exclusivas do canal online e WhatsApp"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                />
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
                                    {editingCenter ? 'Salvar Alterações' : 'Criar Centro de Custo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
