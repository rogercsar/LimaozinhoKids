'use client';
import { useState } from 'react';
import { StatCard } from '@/components/dashboard/StatCard';
import { TrendingUp, TrendingDown, DollarSign, Wallet, Calendar, CreditCard, Plus, Filter, CheckCircle, Clock } from 'lucide-react';
import { useFinance, Transaction } from '@/components/providers/FinanceProvider';
import { TransactionModal } from './TransactionModal';

export default function FinancePage() {
    const { transactions, updateTransactionStatus } = useFinance();
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'income' | 'expense'>('income');
    const [activeTab, setActiveTab] = useState<'history' | 'payable' | 'receivable'>('history');

    // Calculations
    const income = transactions.filter(t => t.type === 'income' && t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense' && t.status === 'paid').reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expenses;

    const pendingPayable = transactions
        .filter(t => t.type === 'expense' && t.status === 'pending')
        .reduce((acc, t) => acc + t.amount, 0);

    const pendingReceivable = transactions
        .filter(t => t.type === 'income' && t.status === 'pending')
        .reduce((acc, t) => acc + t.amount, 0);

    // Filters
    const filteredTransactions = transactions.filter(t => {
        if (activeTab === 'history') return t.status === 'paid';
        if (activeTab === 'payable') return t.type === 'expense' && t.status === 'pending';
        if (activeTab === 'receivable') return t.type === 'income' && t.status === 'pending';
        return true;
    });

    const handleOpenModal = (type: 'income' | 'expense') => {
        setModalType(type);
        setIsModalOpen(true);
    };

    const handleMarkAsPaid = (id: number) => {
        if (confirm('Marcar esta transação como paga/recebida?')) {
            updateTransactionStatus(id, 'paid');
            setSelectedTransaction(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-neutral-900">Financeiro</h1>
                    <p className="text-neutral-500">Fluxo de caixa e agendamentos.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => handleOpenModal('expense')}
                        className="px-4 py-2 bg-red-100 text-red-700 font-medium rounded-lg hover:bg-red-200 transition-colors flex items-center gap-2"
                    >
                        <Plus size={18} /> Despesa
                    </button>
                    <button
                        onClick={() => handleOpenModal('income')}
                        className="px-4 py-2 bg-green-100 text-green-700 font-medium rounded-lg hover:bg-green-200 transition-colors flex items-center gap-2"
                    >
                        <Plus size={18} /> Receita
                    </button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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

            <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
                <div className="border-b border-neutral-200">
                    <div className="flex overflow-x-auto">
                        <button
                            onClick={() => setActiveTab('history')}
                            className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'history' ? 'border-neutral-900 text-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
                        >
                            Histórico de Movimentações
                        </button>
                        <button
                            onClick={() => setActiveTab('payable')}
                            className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'payable' ? 'border-red-500 text-red-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
                        >
                            Contas a Pagar
                        </button>
                        <button
                            onClick={() => setActiveTab('receivable')}
                            className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${activeTab === 'receivable' ? 'border-green-500 text-green-600' : 'border-transparent text-neutral-500 hover:text-neutral-700'}`}
                        >
                            Contas a Receber
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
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
                                            {t.status === 'pending' && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleMarkAsPaid(t.id);
                                                    }}
                                                    className="text-blue-600 hover:text-blue-900 text-xs border border-blue-200 px-2 py-1 rounded bg-blue-50"
                                                >
                                                    Dar Baixa
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <TransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                type={modalType}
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
