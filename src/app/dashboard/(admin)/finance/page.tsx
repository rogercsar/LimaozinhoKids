'use client';
import { useState } from 'react';
import { StatCard } from '@/components/dashboard/StatCard';
import { 
    TrendingUp, 
    TrendingDown, 
    DollarSign, 
    Wallet, 
    Calendar, 
    CreditCard, 
    Plus, 
    Filter, 
    CheckCircle, 
    Clock, 
    Landmark, 
    Tag, 
    Building2, 
    FileText, 
    ArrowUpDown, 
    Search, 
    ArrowRightLeft,
    Layers,
    X
} from 'lucide-react';
import { useFinance, Transaction } from '@/components/providers/FinanceProvider';
import { TransactionModal } from './TransactionModal';
import { BankAccountsTab } from './BankAccountsTab';
import { ChartOfAccountsTab } from './ChartOfAccountsTab';
import { CostCentersTab } from './CostCentersTab';
import { DreTab } from './DreTab';
import { useFeedback } from '@/components/ui/FeedbackModal';

type FinanceTab = 'transactions' | 'accounts' | 'chart' | 'cost_centers' | 'dre';

export default function FinancePage() {
    const { 
        transactions, 
        bankAccounts, 
        costCenters, 
        chartOfAccounts, 
        updateTransactionStatus, 
        deleteTransaction,
        getTotalBalance,
        getAccountBalance 
    } = useFinance();
    const { confirm, toast } = useFeedback();

    const [mainTab, setMainTab] = useState<FinanceTab>('transactions');
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'income' | 'expense'>('income');
    const [activeStatusTab, setActiveStatusTab] = useState<'all' | 'history' | 'payable' | 'receivable'>('history');

    // Advanced filters for transactions tab
    const [searchTerm, setSearchTerm] = useState('');
    const [filterAccount, setFilterAccount] = useState<string>('all');
    const [filterCostCenter, setFilterCostCenter] = useState<string>('all');

    // Calculations
    const consolidatedBalance = getTotalBalance();

    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthIncome = transactions
        .filter(t => t.type === 'income' && t.status === 'paid' && t.date.startsWith(currentMonth))
        .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const monthExpenses = transactions
        .filter(t => (t.type === 'expense' || (t.type as string) === 'cost') && t.status === 'paid' && t.date.startsWith(currentMonth))
        .reduce((acc, t) => acc + Number(t.amount || 0), 0);
    const monthNetProfit = monthIncome - monthExpenses;

    const pendingPayable = transactions
        .filter(t => (t.type === 'expense' || (t.type as string) === 'cost') && t.status === 'pending')
        .reduce((acc, t) => acc + Number(t.amount || 0), 0);

    const pendingReceivable = transactions
        .filter(t => t.type === 'income' && t.status === 'pending')
        .reduce((acc, t) => acc + Number(t.amount || 0), 0);

    // Filtered transactions
    const filteredTransactions = transactions.filter(t => {
        // Status tab filter
        if (activeStatusTab === 'history' && t.status !== 'paid') return false;
        if (activeStatusTab === 'payable' && !(t.type === 'expense' && t.status === 'pending')) return false;
        if (activeStatusTab === 'receivable' && !(t.type === 'income' && t.status === 'pending')) return false;

        // Account filter
        if (filterAccount !== 'all' && t.account_id !== filterAccount && t.destination_account_id !== filterAccount) {
            return false;
        }

        // Cost Center filter
        if (filterCostCenter !== 'all' && t.cost_center_id !== filterCostCenter) {
            return false;
        }

        // Search text
        if (searchTerm.trim()) {
            const query = searchTerm.toLowerCase();
            const desc = (t.description || '').toLowerCase();
            const cust = (t.customerName || t.customer_name || '').toLowerCase();
            const cat = (t.category || '').toLowerCase();
            const doc = (t.document_number || '').toLowerCase();
            if (!desc.includes(query) && !cust.includes(query) && !cat.includes(query) && !doc.includes(query)) {
                return false;
            }
        }

        return true;
    });

    const handleOpenModal = (type: 'income' | 'expense') => {
        setModalType(type);
        setEditingTransaction(null);
        setIsModalOpen(true);
    };

    const handleEditTransaction = (transaction: Transaction) => {
        setModalType((transaction.type === 'transfer' ? 'income' : transaction.type) as 'income' | 'expense');
        setEditingTransaction(transaction);
        setIsModalOpen(true);
    };

    const handleDeleteTransaction = async (id: string) => {
        const ok = await confirm({
            title: 'Excluir Transação',
            message: 'Tem certeza que deseja excluir esta transação financeira?',
            confirmText: 'Excluir',
            cancelText: 'Cancelar',
            variant: 'danger'
        });
        if (ok) {
            await deleteTransaction(id);
            setSelectedTransaction(null);
            toast.success('Transação excluída com sucesso!');
        }
    };

    const handleMarkAsPaid = async (id: string) => {
        const ok = await confirm({
            title: 'Confirmar Pagamento',
            message: 'Marcar esta transação como realizada (paga ou recebida)?',
            confirmText: 'Confirmar Baixa',
            cancelText: 'Cancelar',
            variant: 'default'
        });
        if (ok) {
            await updateTransactionStatus(id, 'paid');
            setSelectedTransaction(null);
            toast.success('Transação liquidada com sucesso!');
        }
    };

    return (
        <div className="space-y-6 flex flex-col min-h-[calc(100vh-7rem)]">
            {/* Top Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Financeiro</h1>
                    <p className="text-xs text-neutral-500">
                        Fluxo de caixa, conciliação bancária, plano de contas e centros de custos.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handleOpenModal('expense')}
                        className="flex-1 md:flex-none justify-center px-4 py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded-xl transition-all flex items-center gap-2 text-xs shadow-sm border border-rose-200"
                    >
                        <Plus size={16} /> Nova Despesa
                    </button>
                    <button
                        onClick={() => handleOpenModal('income')}
                        className="flex-1 md:flex-none justify-center px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-all flex items-center gap-2 text-xs shadow-sm"
                    >
                        <Plus size={16} /> Nova Receita
                    </button>
                </div>
            </div>

            {/* Primary Tab Navigation */}
            <div className="border-b border-neutral-200 -mx-4 md:mx-0 px-4 md:px-0">
                <div className="flex overflow-x-auto scrollbar-hide gap-1">
                    <button
                        onClick={() => setMainTab('transactions')}
                        className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
                            mainTab === 'transactions'
                                ? 'border-neutral-900 text-neutral-900'
                                : 'border-transparent text-neutral-500 hover:text-neutral-700'
                        }`}
                    >
                        <ArrowUpDown size={16} />
                        Lançamentos & Fluxo
                    </button>

                    <button
                        onClick={() => setMainTab('accounts')}
                        className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
                            mainTab === 'accounts'
                                ? 'border-neutral-900 text-neutral-900'
                                : 'border-transparent text-neutral-500 hover:text-neutral-700'
                        }`}
                    >
                        <Landmark size={16} />
                        Bancos & Caixas
                        {bankAccounts.length > 0 && (
                            <span className="text-[10px] bg-neutral-100 text-neutral-700 px-1.5 py-0.5 rounded-full">
                                {bankAccounts.length}
                            </span>
                        )}
                    </button>

                    <button
                        onClick={() => setMainTab('chart')}
                        className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
                            mainTab === 'chart'
                                ? 'border-neutral-900 text-neutral-900'
                                : 'border-transparent text-neutral-500 hover:text-neutral-700'
                        }`}
                    >
                        <Tag size={16} />
                        Plano de Contas
                    </button>

                    <button
                        onClick={() => setMainTab('cost_centers')}
                        className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
                            mainTab === 'cost_centers'
                                ? 'border-neutral-900 text-neutral-900'
                                : 'border-transparent text-neutral-500 hover:text-neutral-700'
                        }`}
                    >
                        <Building2 size={16} />
                        Centros de Custo
                    </button>

                    <button
                        onClick={() => setMainTab('dre')}
                        className={`flex items-center gap-2 px-4 py-3 text-xs md:text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${
                            mainTab === 'dre'
                                ? 'border-neutral-900 text-neutral-900'
                                : 'border-transparent text-neutral-500 hover:text-neutral-700'
                        }`}
                    >
                        <FileText size={16} />
                        DRE Gerencial
                    </button>
                </div>
            </div>

            {/* TAB CONTENT: BANCOS & CAIXAS */}
            {mainTab === 'accounts' && <BankAccountsTab />}

            {/* TAB CONTENT: PLANO DE CONTAS */}
            {mainTab === 'chart' && <ChartOfAccountsTab />}

            {/* TAB CONTENT: CENTROS DE CUSTO */}
            {mainTab === 'cost_centers' && <CostCentersTab />}

            {/* TAB CONTENT: DRE GERENCIAL */}
            {mainTab === 'dre' && <DreTab />}

            {/* TAB CONTENT: LANÇAMENTOS & FLUXO */}
            {mainTab === 'transactions' && (
                <div className="space-y-6">
                    {/* Stat Cards */}
                    <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Saldo Consolidado"
                            value={`R$ ${consolidatedBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                            icon={Wallet}
                            trend="Disponível"
                            trendUp={consolidatedBalance >= 0}
                        />
                        <StatCard
                            title="A Pagar (Agendado)"
                            value={`R$ ${pendingPayable.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                            icon={Clock}
                            trend="Previsão de saída"
                            trendUp={false}
                        />
                        <StatCard
                            title="A Receber (Agendado)"
                            value={`R$ ${pendingReceivable.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                            icon={Clock}
                            trend="Previsão de entrada"
                            trendUp={true}
                        />
                        <StatCard
                            title="Lucro Líquido (Mês)"
                            value={`R$ ${monthNetProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                            icon={TrendingUp}
                            trend={monthNetProfit >= 0 ? "Positivo" : "Negativo"}
                            trendUp={monthNetProfit >= 0}
                        />
                    </div>

                    {/* Filter Bar */}
                    <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm space-y-3">
                        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                            {/* Status Sub-tabs */}
                            <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-hide">
                                <button
                                    onClick={() => setActiveStatusTab('history')}
                                    className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                                        activeStatusTab === 'history'
                                            ? 'bg-neutral-900 text-white'
                                            : 'text-neutral-600 hover:bg-neutral-100'
                                    }`}
                                >
                                    Realizado (Histórico)
                                </button>
                                <button
                                    onClick={() => setActiveStatusTab('payable')}
                                    className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                                        activeStatusTab === 'payable'
                                            ? 'bg-rose-600 text-white'
                                            : 'text-neutral-600 hover:bg-neutral-100'
                                    }`}
                                >
                                    A Pagar ({transactions.filter(t => t.type === 'expense' && t.status === 'pending').length})
                                </button>
                                <button
                                    onClick={() => setActiveStatusTab('receivable')}
                                    className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                                        activeStatusTab === 'receivable'
                                            ? 'bg-emerald-600 text-white'
                                            : 'text-neutral-600 hover:bg-neutral-100'
                                    }`}
                                >
                                    A Receber ({transactions.filter(t => t.type === 'income' && t.status === 'pending').length})
                                </button>
                                <button
                                    onClick={() => setActiveStatusTab('all')}
                                    className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-colors whitespace-nowrap ${
                                        activeStatusTab === 'all'
                                            ? 'bg-neutral-900 text-white'
                                            : 'text-neutral-600 hover:bg-neutral-100'
                                    }`}
                                >
                                    Todos ({transactions.length})
                                </button>
                            </div>

                            {/* Search */}
                            <div className="relative flex-1 md:max-w-xs">
                                <Search className="absolute left-3 top-2.5 text-neutral-400" size={15} />
                                <input
                                    type="text"
                                    placeholder="Buscar descrição, pessoa ou NF..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-8 pr-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white transition-all"
                                />
                            </div>
                        </div>

                        {/* Extra Dropdown Filters */}
                        {(bankAccounts.length > 0 || costCenters.length > 0) && (
                            <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-2 text-xs">
                                <span className="text-neutral-400 font-semibold flex items-center gap-1">
                                    <Filter size={12} /> Filtrar por:
                                </span>

                                {bankAccounts.length > 0 && (
                                    <select
                                        value={filterAccount}
                                        onChange={(e) => setFilterAccount(e.target.value)}
                                        className="bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-700 outline-none"
                                    >
                                        <option value="all">Todas as Contas</option>
                                        {bankAccounts.map(acc => (
                                            <option key={acc.id} value={acc.id}>{acc.name}</option>
                                        ))}
                                    </select>
                                )}

                                {costCenters.length > 0 && (
                                    <select
                                        value={filterCostCenter}
                                        onChange={(e) => setFilterCostCenter(e.target.value)}
                                        className="bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1 text-xs font-medium text-neutral-700 outline-none"
                                    >
                                        <option value="all">Todos os Centros de Custo</option>
                                        {costCenters.map(cc => (
                                            <option key={cc.id} value={cc.id}>{cc.name}</option>
                                        ))}
                                    </select>
                                )}

                                {(filterAccount !== 'all' || filterCostCenter !== 'all' || searchTerm) && (
                                    <button
                                        onClick={() => {
                                            setFilterAccount('all');
                                            setFilterCostCenter('all');
                                            setSearchTerm('');
                                        }}
                                        className="text-xs text-rose-600 hover:underline font-medium ml-auto"
                                    >
                                        Limpar Filtros
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Desktop Table & Mobile View */}
                    <div className="bg-white md:rounded-2xl border-y md:border border-neutral-200 overflow-hidden -mx-4 md:mx-0 flex-1 flex flex-col mb-4 md:mb-0 shadow-sm">
                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="min-w-full divide-y divide-neutral-200">
                                <thead className="bg-neutral-50">
                                    <tr>
                                        <th className="px-6 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Data / Venc.</th>
                                        <th className="px-6 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Descrição & Classificação</th>
                                        <th className="px-6 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Conta / Centro</th>
                                        <th className="px-6 py-3.5 text-left text-xs font-bold text-neutral-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3.5 text-right text-xs font-bold text-neutral-500 uppercase tracking-wider">Valor</th>
                                        <th className="px-6 py-3.5 text-right text-xs font-bold text-neutral-500 uppercase tracking-wider">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-neutral-200">
                                    {filteredTransactions.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-neutral-500 text-xs">
                                                Nenhuma transação encontrada com os filtros selecionados.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredTransactions.map((t) => {
                                            const account = bankAccounts.find(a => a.id === t.account_id);
                                            const costCenter = costCenters.find(c => c.id === t.cost_center_id);
                                            const chartAcc = chartOfAccounts.find(c => c.id === t.chart_account_id);

                                            return (
                                                <tr
                                                    key={t.id}
                                                    className="hover:bg-neutral-50/80 cursor-pointer transition-colors"
                                                    onClick={() => setSelectedTransaction(t)}
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap text-xs text-neutral-500">
                                                        <div>{new Date(t.date).toLocaleDateString('pt-BR')}</div>
                                                        {t.due_date && (
                                                            <div className="text-[10px] text-amber-600 font-medium">
                                                                Venc: {new Date(t.due_date).toLocaleDateString('pt-BR')}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-xs font-medium text-neutral-900 max-w-xs">
                                                        <div className="font-bold truncate">{t.description}</div>
                                                        <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-neutral-500 truncate">
                                                            <span className="truncate">{chartAcc ? chartAcc.name : (t.category || 'Geral')}</span>
                                                            {t.document_number && (
                                                                <span className="text-neutral-400 font-mono">• {t.document_number}</span>
                                                            )}
                                                            {t.customerName && (
                                                                <span className="text-neutral-400">• {t.customerName}</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                                                        {account ? (
                                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-700 font-medium text-[11px]">
                                                                <Landmark size={11} /> {account.name}
                                                            </span>
                                                        ) : (
                                                            <span className="text-neutral-400 text-[11px]">Sem conta</span>
                                                        )}
                                                        {costCenter && (
                                                            <div className="text-[10px] text-neutral-500 mt-0.5">
                                                                {costCenter.name}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                                                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                                            t.status === 'paid'
                                                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                        }`}>
                                                            {t.status === 'paid' ? 'Realizado' : 'Agendado'}
                                                        </span>
                                                    </td>
                                                    <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-black ${
                                                        t.type === 'income' ? 'text-emerald-600' : (t.type === 'transfer' ? 'text-blue-600' : 'text-rose-600')
                                                    }`}>
                                                        {t.type === 'income' ? '+' : (t.type === 'transfer' ? '⇆ ' : '-')} R$ {Number(t.amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-medium">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            {t.status === 'pending' && (
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleMarkAsPaid(t.id);
                                                                    }}
                                                                    className="flex items-center gap-1 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold px-2.5 py-1.5 rounded-lg transition-colors border border-emerald-200"
                                                                >
                                                                    <CheckCircle size={13} />
                                                                    Baixar
                                                                </button>
                                                            )}
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEditTransaction(t);
                                                                }}
                                                                className="p-1.5 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                                                                title="Editar"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteTransaction(t.id);
                                                                }}
                                                                className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
                                                                title="Excluir"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile List View */}
                        <div className="md:hidden divide-y divide-neutral-100 bg-white">
                            {filteredTransactions.length === 0 ? (
                                <div className="p-8 text-center text-neutral-500 text-xs">
                                    <p>Nenhuma transação encontrada.</p>
                                </div>
                            ) : (
                                filteredTransactions.map((t) => (
                                    <div
                                        key={t.id}
                                        className="p-4 active:bg-neutral-50"
                                        onClick={() => setSelectedTransaction(t)}
                                    >
                                        <div className="flex items-center justify-between gap-3 mb-2">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold ${
                                                    t.type === 'income' 
                                                        ? 'bg-emerald-50 text-emerald-600' 
                                                        : (t.type === 'transfer' ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-600')
                                                }`}>
                                                    {t.type === 'income' ? <TrendingUp size={18} /> : (t.type === 'transfer' ? <ArrowRightLeft size={16} /> : <TrendingDown size={18} />)}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="font-bold text-neutral-900 truncate text-xs">{t.description}</h3>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                                                        <span>{new Date(t.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
                                                        <span className="w-1 h-1 rounded-full bg-neutral-300"></span>
                                                        <span className="truncate">{t.category || 'Geral'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className={`font-black text-xs ${
                                                    t.type === 'income' ? 'text-emerald-600' : (t.type === 'transfer' ? 'text-blue-600' : 'text-rose-600')
                                                }`}>
                                                    {t.type === 'income' ? '+' : (t.type === 'transfer' ? '⇆ ' : '-')} R$ {Number(t.amount || 0).toFixed(0)}
                                                </p>
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                                    t.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                                }`}>
                                                    {t.status === 'paid' ? 'Pago' : 'Pendente'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Mobile Actions */}
                                        <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-neutral-100">
                                            {t.status === 'pending' && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleMarkAsPaid(t.id);
                                                    }}
                                                    className="col-span-2 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl"
                                                >
                                                    <CheckCircle size={14} /> Baixar
                                                </button>
                                            )}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleEditTransaction(t);
                                                }}
                                                className={`${t.status === 'pending' ? 'col-span-1' : 'col-span-2'} flex items-center justify-center gap-1.5 text-xs font-bold text-neutral-700 bg-neutral-100 px-3 py-2 rounded-xl`}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteTransaction(t.id);
                                                }}
                                                className={`${t.status === 'pending' ? 'col-span-1' : 'col-span-2'} flex items-center justify-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 px-3 py-2 rounded-xl`}
                                            >
                                                Excluir
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Criação / Edição de Transação */}
            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                type={modalType}
                initialData={editingTransaction}
            />

            {/* Modal de Detalhes da Transação */}
            {selectedTransaction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedTransaction(null)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
                        <div className="p-5 border-b border-neutral-100 flex justify-between items-start bg-neutral-50/70">
                            <div>
                                <h3 className="text-lg font-bold text-neutral-900">Detalhes da Transação</h3>
                                <p className="text-xs text-neutral-500">
                                    ID: {selectedTransaction.id.slice(0, 8)} • {new Date(selectedTransaction.date).toLocaleDateString('pt-BR')}
                                </p>
                            </div>
                            <button onClick={() => setSelectedTransaction(null)} className="text-neutral-400 hover:text-neutral-600 p-1.5 rounded-lg hover:bg-neutral-100">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-3 text-xs">
                                <div className="p-3 bg-neutral-50 rounded-xl">
                                    <span className="font-bold text-neutral-400 uppercase block mb-1 text-[10px]">Cliente / Favorecido</span>
                                    <span className="font-bold text-neutral-900">{selectedTransaction.customerName || 'Não especificado'}</span>
                                </div>
                                <div className="p-3 bg-neutral-50 rounded-xl">
                                    <span className="font-bold text-neutral-400 uppercase block mb-1 text-[10px]">Forma de Pagamento</span>
                                    <span className="font-bold text-neutral-900 uppercase">{selectedTransaction.paymentMethod || selectedTransaction.payment_method || 'N/A'}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-xs">
                                <div className="p-3 bg-neutral-50 rounded-xl">
                                    <span className="font-bold text-neutral-400 uppercase block mb-1 text-[10px]">Conta Bancária / Caixa</span>
                                    <span className="font-bold text-neutral-900">
                                        {bankAccounts.find(a => a.id === selectedTransaction.account_id)?.name || 'Sem conta'}
                                    </span>
                                </div>
                                <div className="p-3 bg-neutral-50 rounded-xl">
                                    <span className="font-bold text-neutral-400 uppercase block mb-1 text-[10px]">Centro de Custos</span>
                                    <span className="font-bold text-neutral-900">
                                        {costCenters.find(c => c.id === selectedTransaction.cost_center_id)?.name || 'Nenhum'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-neutral-50 rounded-xl border border-neutral-100">
                                <div>
                                    <p className="text-[10px] text-neutral-400 uppercase font-bold">Valor</p>
                                    <p className={`text-2xl font-black ${selectedTransaction.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                        R$ {Number(selectedTransaction.amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-neutral-400 uppercase font-bold mb-1">Status</p>
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                        selectedTransaction.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                    }`}>
                                        {selectedTransaction.status === 'paid' ? 'REALIZADO' : 'PENDENTE'}
                                    </span>
                                </div>
                            </div>

                            {selectedTransaction.status === 'pending' && (
                                <button
                                    onClick={() => handleMarkAsPaid(selectedTransaction.id)}
                                    className="w-full bg-neutral-900 text-white font-bold py-3 rounded-xl hover:bg-neutral-800 transition-colors text-xs flex items-center justify-center gap-2"
                                >
                                    <CheckCircle size={16} /> Confirmar Pagamento / Recebimento
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
