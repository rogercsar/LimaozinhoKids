'use client';
import { useState } from 'react';
import { StatCard } from '@/components/dashboard/StatCard';
import { TrendingUp, TrendingDown, DollarSign, Wallet, Calendar, CreditCard, Plus, Filter, CheckCircle, Clock } from 'lucide-react';
import { useFinance, Transaction } from '@/components/providers/FinanceProvider';
import { TransactionModal } from './TransactionModal';
import { useFeedback } from '@/components/ui/FeedbackModal';

export default function FinancePage() {
    const { transactions, updateTransactionStatus, deleteTransaction } = useFinance();
    const { confirm, toast } = useFeedback();
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'income' | 'expense'>('income');
    const [activeTab, setActiveTab] = useState<'history' | 'payable' | 'receivable'>('history');

    // Calculations
    const income = transactions.filter(t => t.type === 'income' && t.status === 'paid').reduce((acc: number, t: any) => acc + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense' && t.status === 'paid').reduce((acc: number, t: any) => acc + t.amount, 0);
    const balance = income - expenses;

    const pendingPayable = transactions
        .filter(t => t.type === 'expense' && t.status === 'pending')
        .reduce((acc: number, t: any) => acc + t.amount, 0);

    const pendingReceivable = transactions
        .filter(t => t.type === 'income' && t.status === 'pending')
        .reduce((acc: number, t: any) => acc + t.amount, 0);


    // Filters
    const filteredTransactions = transactions.filter(t => {
        if (activeTab === 'history') return t.status === 'paid';
        if (activeTab === 'payable') return t.type === 'expense' && t.status === 'pending';
        if (activeTab === 'receivable') return t.type === 'income' && t.status === 'pending';
        return true;
    });

    const handleOpenModal = (type: 'income' | 'expense') => {
        setModalType(type);
        setEditingTransaction(null);
        setIsModalOpen(true);
    };

    const handleEditTransaction = (transaction: Transaction) => {
        setModalType(transaction.type);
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
            deleteTransaction(id);
            setSelectedTransaction(null);
            toast.success('Transação excluída com sucesso!');
        }
    };

    const handleMarkAsPaid = async (id: string) => {
        const ok = await confirm({
            title: 'Confirmar Pagamento',
            message: 'Marcar esta transação como paga/recebida?',
            confirmText: 'Marcar como paga',
            cancelText: 'Cancelar',
            variant: 'default'
        });
        if (ok) {
            updateTransactionStatus(id, 'paid');
            setSelectedTransaction(null);
            toast.success('Transação marcada como paga!');
        }
    };


    return (
        <div className="space-y-6 flex flex-col min-h-[calc(100vh-7rem)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Financeiro</h1>
                    <p className="text-neutral-500">Fluxo de caixa e agendamentos.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handleOpenModal('expense')}
                        className="flex-1 md:flex-none justify-center px-4 py-2 bg-red-100 text-red-700 font-medium rounded-lg hover:bg-red-200 transition-colors flex items-center gap-2"
                    >
                        <Plus size={18} /> Despesa
                    </button>
                    <button
                        onClick={() => handleOpenModal('income')}
                        className="flex-1 md:flex-none justify-center px-4 py-2 bg-green-100 text-green-700 font-medium rounded-lg hover:bg-green-200 transition-colors flex items-center gap-2"
                    >
                        <Plus size={18} /> Receita
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Saldo Atual"
                    value={`R$ ${balance.toFixed(2)}`}
                    icon={Wallet}
                    trend="Positivo"
                    trendUp={balance >= 0}
                />
                <StatCard
                    title="A Pagar (Agendado)"
                    value={`R$ ${pendingPayable.toFixed(2)}`}
                    icon={Clock}
                    trend="Pendente"
                    trendUp={false}
                />
                <StatCard
                    title="A Receber (Agendado)"
                    value={`R$ ${pendingReceivable.toFixed(2)}`}
                    icon={Clock}
                    trend="Previsto"
                    trendUp={true}
                />
                <StatCard
                    title="Lucro Líquido (Mês)"
                    value={`R$ ${(income - expenses).toFixed(2)}`}
                    icon={TrendingUp}
                    trend="+5%"
                    trendUp={true}
                />
            </div>

            {/* Desktop Container */}
            <div className="bg-white md:rounded-xl border-y md:border border-neutral-200 overflow-hidden -mx-4 md:mx-0 flex-1 flex flex-col mb-4 md:mb-0">
                <div className="border-b border-neutral-200 px-4 md:px-0">
                    <div className="flex overflow-x-auto scrollbar-hide">
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`px-4 md:px-6 py-4 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'history' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
                        >
                            Histórico
                        </button>
                        <button
                            onClick={() => setActiveTab('payable')}
                            className={`px-4 md:px-6 py-4 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'payable' ? 'border-red-500 text-red-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
                        >
                            A Pagar
                        </button>
                        <button
                            onClick={() => setActiveTab('receivable')}
                            className={`px-4 md:px-6 py-4 text-sm font-bold border-b-2 whitespace-nowrap transition-colors ${activeTab === 'receivable' ? 'border-green-500 text-green-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
                        >
                            A Receber
                        </button>
                    </div>
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200">
                        <thead className="bg-neutral-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Data / Venc.</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Descrição</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Categoria</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase">Valor</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-neutral-200">
                            {filteredTransactions.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-10 text-center text-neutral-500">
                                        Nenhuma transação encontrada nesta categoria.
                                    </td>
                                </tr>
                            ) : (
                                filteredTransactions.map((t) => (
                                    <tr
                                        key={t.id}
                                        className="hover:bg-neutral-50 cursor-pointer transition-colors"
                                        onClick={() => setSelectedTransaction(t)}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                                            {new Date(t.date).toLocaleDateString('pt-BR')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-neutral-900">
                                            {t.description}
                                            {t.recurrence && t.recurrence !== 'none' && (
                                                <span className="ml-2 text-xs text-neutral-400 border border-neutral-200 px-1 rounded">
                                                    Recorrente
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                                            {t.category || 'Outros'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${t.status === 'paid'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                {t.status === 'paid' ? 'Realizado' : 'Agendado'}
                                            </span>
                                        </td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-bold ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                            {t.type === 'expense' ? '-' : '+'} R$ {t.amount.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center justify-end gap-2">
                                                {t.status === 'pending' && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleMarkAsPaid(t.id);
                                                        }}
                                                        className="flex items-center gap-1.5 text-blue-700 bg-blue-50 hover:bg-blue-100 text-xs font-bold px-3 py-2 rounded-lg transition-colors"
                                                    >
                                                        <CheckCircle size={14} />
                                                        Baixar
                                                    </button>
                                                )}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditTransaction(t);
                                                    }}
                                                    className="p-2 text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                                                    title="Editar"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-pencil"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteTransaction(t.id);
                                                    }}
                                                    className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                                    title="Excluir"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile List View */}
                <div className="md:hidden divide-y divide-neutral-100 bg-white">
                    {filteredTransactions.length === 0 ? (
                        <div className="p-8 text-center text-neutral-500 text-sm">
                            <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <DollarSign size={20} className="text-neutral-400" />
                            </div>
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
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${t.type === 'income' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                            }`}>
                                            {t.type === 'income' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                                        </div>
                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-neutral-900 truncate text-sm">{t.description}</h3>
                                            <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                                                <span>{new Date(t.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
                                                <span className="w-1 h-1 rounded-full bg-neutral-300"></span>
                                                <span className="truncate">{t.category || 'Geral'}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className={`font-bold text-sm ${t.type === 'income' ? 'text-green-600' : 'text-neutral-900'}`}>
                                            {t.type === 'expense' ? '-' : '+'} R$ {t.amount.toFixed(0)}
                                        </p>
                                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${t.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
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
                                            className="col-span-2 flex items-center justify-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition-colors"
                                        >
                                            <CheckCircle size={14} />
                                            Baixar
                                        </button>
                                    )}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleEditTransaction(t);
                                        }}
                                        className={`${t.status === 'pending' ? 'col-span-1' : 'col-span-2'} flex items-center justify-center gap-2 text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 px-3 py-2 rounded-lg transition-colors`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-pencil"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
                                        Editar
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteTransaction(t.id);
                                        }}
                                        className={`${t.status === 'pending' ? 'col-span-1' : 'col-span-2'} flex items-center justify-center gap-2 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg transition-colors`}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trash-2"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" /></svg>
                                        Excluir
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                type={modalType}
                initialData={editingTransaction}
            />

            {/* Transaction Details Modal */}
            {selectedTransaction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedTransaction(null)} />
                    <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
                        <div className="p-6 border-b border-neutral-200 flex justify-between items-start">
                            <div>
                                <h3 className="text-xl font-bold text-neutral-900">Detalhes da Transação</h3>
                                <p className="text-sm text-neutral-500">#{selectedTransaction.id} - {new Date(selectedTransaction.date).toLocaleDateString()}</p>
                            </div>
                            <button onClick={() => setSelectedTransaction(null)} className="text-neutral-400 hover:text-neutral-600 font-bold text-xl">&times;</button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-neutral-50 rounded-lg">
                                    <span className="text-xs font-bold text-neutral-500 uppercase block mb-1">Cliente / Destino</span>
                                    <span className="font-medium text-neutral-900">{selectedTransaction.customerName || 'N/A'}</span>
                                </div>
                                <div className="p-3 bg-neutral-50 rounded-lg">
                                    <span className="text-xs font-bold text-neutral-500 uppercase block mb-1">Método</span>
                                    <span className="font-medium text-neutral-900 uppercase">{selectedTransaction.paymentMethod || 'N/A'}</span>
                                </div>
                            </div>

                            <div className="flex justify-between items-center p-4 bg-neutral-50 rounded-lg border border-neutral-100">
                                <div>
                                    <p className="text-xs text-neutral-500 uppercase font-bold">Valor</p>
                                    <p className={`text-xl font-bold ${selectedTransaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                        R$ {selectedTransaction.amount.toFixed(2)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-neutral-500 uppercase font-bold mb-1">Status</p>
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${selectedTransaction.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {selectedTransaction.status === 'paid' ? 'PAGO' : 'PENDENTE'}
                                    </span>
                                </div>
                            </div>

                            {selectedTransaction.installments ? (
                                <div>
                                    <h4 className="font-bold text-neutral-900 mb-3 flex items-center gap-2">
                                        <CreditCard size={18} /> Parcelas
                                    </h4>
                                    <div className="border border-neutral-200 rounded-lg overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead className="bg-neutral-50 border-b border-neutral-200">
                                                <tr>
                                                    <th className="px-4 py-2 text-left font-medium text-neutral-500">#</th>
                                                    <th className="px-4 py-2 text-left font-medium text-neutral-500">Vencimento</th>
                                                    <th className="px-4 py-2 text-right font-medium text-neutral-500">Valor</th>
                                                    <th className="px-4 py-2 text-center font-medium text-neutral-500">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-neutral-100">
                                                {selectedTransaction.installments.map((inst, idx) => (
                                                    <tr key={idx}>
                                                        <td className="px-4 py-3 font-medium text-neutral-900">{inst.number}ª</td>
                                                        <td className="px-4 py-3 text-neutral-500 flex items-center gap-2">
                                                            <Calendar size={14} /> {inst.dueDate.split('-').reverse().join('/')}
                                                        </td>
                                                        <td className="px-4 py-3 text-right font-bold text-neutral-900">R$ {inst.value.toFixed(2)}</td>
                                                        <td className="px-4 py-3 text-center">
                                                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${inst.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                                }`}>
                                                                {inst.status === 'paid' ? 'Pago' : 'Pendente'}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            ) : null}

                            {selectedTransaction.status === 'pending' && (
                                <button
                                    onClick={() => handleMarkAsPaid(selectedTransaction.id)}
                                    className="w-full bg-neutral-900 text-white font-bold py-3 rounded-xl hover:bg-neutral-800 transition-colors"
                                >
                                    Confirmar Pagamento / Recebimento
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
