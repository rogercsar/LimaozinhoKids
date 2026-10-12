import { useState, useMemo } from 'react';
import { 
    FileText, 
    Calendar, 
    Building2, 
    TrendingUp, 
    TrendingDown, 
    DollarSign, 
    PieChart, 
    ArrowUpRight, 
    ArrowDownRight,
    Printer,
    Download
} from 'lucide-react';
import { useFinance } from '@/components/providers/FinanceProvider';

export function DreTab() {
    const { transactions, chartOfAccounts, costCenters } = useFinance();

    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState<string>(
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    );
    const [selectedCostCenter, setSelectedCostCenter] = useState<string>('all');

    // Filter transactions for period and cost center
    const periodTransactions = useMemo(() => {
        return transactions.filter(t => {
            if (t.status !== 'paid') return false;
            if (!t.date || !t.date.startsWith(selectedMonth)) return false;
            if (selectedCostCenter !== 'all' && t.cost_center_id !== selectedCostCenter) return false;
            return true;
        });
    }, [transactions, selectedMonth, selectedCostCenter]);

    // Financial lines
    // 1. Receitas
    const grossRevenue = useMemo(() => {
        return periodTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    }, [periodTransactions]);

    // 2. Custos CMV (Produtos / Fornecedores)
    const directCosts = useMemo(() => {
        return periodTransactions
            .filter(t => {
                const ca = chartOfAccounts.find(c => c.id === t.chart_account_id);
                return ca?.type === 'cost' || 
                    t.category?.toLowerCase().includes('fornecedor') || 
                    t.category?.toLowerCase().includes('cmv') ||
                    t.category?.toLowerCase().includes('custo');
            })
            .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    }, [periodTransactions, chartOfAccounts]);

    // 3. Lucro Bruto
    const grossProfit = grossRevenue - directCosts;
    const grossMargin = grossRevenue > 0 ? (grossProfit / grossRevenue) * 100 : 0;

    // 4. Despesas Operacionais (excluindo os custos diretos já computados)
    const operatingExpenses = useMemo(() => {
        return periodTransactions
            .filter(t => {
                if (t.type !== 'expense') return false;
                const ca = chartOfAccounts.find(c => c.id === t.chart_account_id);
                if (ca?.type === 'cost') return false;
                if (t.category?.toLowerCase().includes('fornecedor') || t.category?.toLowerCase().includes('cmv')) return false;
                return true;
            })
            .reduce((sum, t) => sum + Number(t.amount || 0), 0);
    }, [periodTransactions, chartOfAccounts]);

    // 5. Resultado Líquido
    const netProfit = grossProfit - operatingExpenses;
    const netMargin = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

    // Group expenses by category / group
    const expensesByGroup = useMemo(() => {
        const groups: Record<string, number> = {};
        periodTransactions
            .filter(t => t.type === 'expense' && !t.category?.toLowerCase().includes('fornecedor') && !t.category?.toLowerCase().includes('cmv'))
            .forEach(t => {
                const ca = chartOfAccounts.find(c => c.id === t.chart_account_id);
                const groupName = ca?.category_group || t.category || 'Outras Despesas';
                groups[groupName] = (groups[groupName] || 0) + Number(t.amount || 0);
            });
        return groups;
    }, [periodTransactions, chartOfAccounts]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6">
            {/* Header and Filters */}
            <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-black text-neutral-900 tracking-tight flex items-center gap-2">
                        <FileText size={20} className="text-emerald-600" />
                        DRE Gerencial (Demonstrativo de Resultado)
                    </h2>
                    <p className="text-xs text-neutral-500">
                        Visão sintética contábil de Receitas, Custos CMV, Despesas e Lucro Líquido
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Month Picker */}
                    <div className="flex items-center gap-1.5 bg-neutral-50 border border-neutral-200 px-3 py-1.5 rounded-xl">
                        <Calendar size={14} className="text-neutral-500" />
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="bg-transparent text-xs font-bold text-neutral-800 outline-none"
                        />
                    </div>

                    {/* Cost Center Filter */}
                    {costCenters.length > 0 && (
                        <div className="flex items-center gap-1.5 bg-neutral-50 border border-neutral-200 px-3 py-1.5 rounded-xl">
                            <Building2 size={14} className="text-neutral-500" />
                            <select
                                value={selectedCostCenter}
                                onChange={(e) => setSelectedCostCenter(e.target.value)}
                                className="bg-transparent text-xs font-bold text-neutral-800 outline-none"
                            >
                                <option value="all">Todos os Centros</option>
                                {costCenters.map(cc => (
                                    <option key={cc.id} value={cc.id}>{cc.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <button
                        onClick={handlePrint}
                        className="p-2 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors"
                        title="Imprimir Relatório"
                    >
                        <Printer size={16} />
                    </button>
                </div>
            </div>

            {/* High Level KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Receita Bruta</p>
                    <p className="text-xl font-black text-emerald-600 mt-1">
                        R$ {grossRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className="text-[10px] text-neutral-400 mt-0.5 block">100% da base</span>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Custos CMV</p>
                    <p className="text-xl font-black text-rose-600 mt-1">
                        - R$ {directCosts.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className="text-[10px] text-neutral-400 mt-0.5 block">
                        {grossRevenue > 0 ? ((directCosts / grossRevenue) * 100).toFixed(1) : '0'}% da receita
                    </span>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Lucro Bruto</p>
                    <p className={`text-xl font-black mt-1 ${grossProfit >= 0 ? 'text-neutral-900' : 'text-rose-600'}`}>
                        R$ {grossProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className="text-[10px] font-bold text-neutral-600 mt-0.5 block">
                        Margem: {grossMargin.toFixed(1)}%
                    </span>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Resultado Líquido</p>
                    <p className={`text-xl font-black mt-1 ${netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        R$ {netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <span className="text-[10px] font-bold text-neutral-600 mt-0.5 block">
                        Margem: {netMargin.toFixed(1)}%
                    </span>
                </div>
            </div>

            {/* DRE Detailed Table Structure */}
            <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
                <div className="p-4 bg-neutral-50/80 border-b border-neutral-200 flex items-center justify-between">
                    <h3 className="text-sm font-black text-neutral-900 tracking-tight">
                        Demonstração de Resultados ({selectedMonth})
                    </h3>
                    <span className="text-xs text-neutral-500 font-medium">Valores em R$ (Real)</span>
                </div>

                <div className="divide-y divide-neutral-100 text-sm">
                    {/* 1. Receitas */}
                    <div className="p-4 bg-emerald-50/20 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">1</span>
                            <span className="font-bold text-neutral-900">RECEITA OPERACIONAL BRUTA</span>
                        </div>
                        <span className="font-black text-emerald-600">
                            + R$ {grossRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </div>

                    {/* 2. Custos */}
                    <div className="p-4 bg-rose-50/20 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">2</span>
                            <span className="font-bold text-neutral-900">(-) CUSTOS DAS MERCADORIAS VENDIDAS (CMV)</span>
                        </div>
                        <span className="font-black text-rose-600">
                            - R$ {directCosts.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </div>

                    {/* 3. Lucro Bruto */}
                    <div className="p-4 bg-neutral-50 flex items-center justify-between font-bold">
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-neutral-700 bg-neutral-200 px-2 py-0.5 rounded">=</span>
                            <span className="text-neutral-900 uppercase">LUCRO BRUTO (MARGEM DE CONTRIBUIÇÃO)</span>
                            <span className="text-xs text-neutral-500 font-normal">({grossMargin.toFixed(1)}%)</span>
                        </div>
                        <span className={`font-black ${grossProfit >= 0 ? 'text-neutral-900' : 'text-rose-600'}`}>
                            R$ {grossProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </div>

                    {/* 4. Despesas Operacionais Header */}
                    <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">3</span>
                            <span className="font-bold text-neutral-900">(-) DESPESAS OPERACIONAIS TOTAIS</span>
                        </div>
                        <span className="font-black text-rose-600">
                            - R$ {operatingExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                    </div>

                    {/* Breakdown of operating expenses by group */}
                    {Object.keys(expensesByGroup).length > 0 && (
                        <div className="bg-neutral-50/50 px-8 py-3 space-y-2 text-xs">
                            {Object.entries(expensesByGroup).map(([grp, val]) => (
                                <div key={grp} className="flex items-center justify-between text-neutral-600">
                                    <span>• {grp}</span>
                                    <span className="font-medium text-neutral-800">
                                        R$ {val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* 5. Lucro Líquido Final */}
                    <div className={`p-5 flex items-center justify-between ${netProfit >= 0 ? 'bg-emerald-50/60' : 'bg-rose-50/60'}`}>
                        <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black ${
                                netProfit >= 0 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                            }`}>
                                =
                            </div>
                            <div>
                                <h4 className="text-base font-black text-neutral-900">RESULTADO LÍQUIDO DO EXERCÍCIO</h4>
                                <p className="text-xs text-neutral-500">
                                    Margem Líquida Final: <b className={netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}>{netMargin.toFixed(1)}%</b>
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className={`text-2xl font-black ${netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                                {netProfit >= 0 ? '+' : ''} R$ {netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
