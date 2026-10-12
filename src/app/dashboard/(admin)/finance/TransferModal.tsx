import { useState } from 'react';
import { X, ArrowRightLeft, DollarSign, Calendar, Landmark, Clock } from 'lucide-react';
import { useFinance } from '@/components/providers/FinanceProvider';
import { useFeedback } from '@/components/ui/FeedbackModal';

interface TransferModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function TransferModal({ isOpen, onClose }: TransferModalProps) {
    const { bankAccounts, transferFunds } = useFinance();
    const { toast } = useFeedback();

    const [fromAccountId, setFromAccountId] = useState('');
    const [toAccountId, setToAccountId] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!fromAccountId || !toAccountId) {
            toast.warning('Selecione a conta de origem e a conta de destino.');
            return;
        }

        if (fromAccountId === toAccountId) {
            toast.warning('A conta de origem e destino devem ser diferentes.');
            return;
        }

        const numericAmount = Number(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            toast.warning('Informe um valor válido maior que zero.');
            return;
        }

        setLoading(true);
        try {
            await transferFunds({
                fromAccountId,
                toAccountId,
                amount: numericAmount,
                date,
                description: description.trim() || undefined
            });
            onClose();
        } catch (error) {
            console.error('Error during transfer:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
                {/* Header */}
                <div className="p-5 border-b border-neutral-100 flex justify-between items-center bg-blue-50/50">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                            <ArrowRightLeft size={18} />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-neutral-900 leading-tight">Transferência entre Contas</h3>
                            <p className="text-xs text-neutral-500">Mover saldo entre caixas e contas bancárias</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 p-1.5 rounded-lg hover:bg-white/80 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Conta Origem */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Landmark size={14} className="text-rose-500" />
                            Conta de Origem (Sai Dinheiro) *
                        </label>
                        <select
                            required
                            value={fromAccountId}
                            onChange={(e) => setFromAccountId(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                        >
                            <option value="">Selecione a conta de saída</option>
                            {bankAccounts.filter(a => a.is_active).map(acc => (
                                <option key={acc.id} value={acc.id}>
                                    {acc.name} ({acc.bank_name || acc.type})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Conta Destino */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                            <Landmark size={14} className="text-emerald-500" />
                            Conta de Destino (Entra Dinheiro) *
                        </label>
                        <select
                            required
                            value={toAccountId}
                            onChange={(e) => setToAccountId(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                        >
                            <option value="">Selecione a conta de entrada</option>
                            {bankAccounts.filter(a => a.is_active && a.id !== fromAccountId).map(acc => (
                                <option key={acc.id} value={acc.id}>
                                    {acc.name} ({acc.bank_name || acc.type})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Valor e Data */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Valor (R$) *</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                                <input
                                    type="number"
                                    required
                                    step="0.01"
                                    min="0.01"
                                    placeholder="0,00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full pl-8 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm font-bold"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Data *</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                                <input
                                    type="date"
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full pl-8 pr-3 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Descrição Opcional */}
                    <div>
                        <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-wider mb-1.5">Descrição / Motivo (Opcional)</label>
                        <input
                            type="text"
                            placeholder="Ex: Depósito de fechamento de caixa, Transferência de lucros"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:bg-white text-sm"
                        />
                    </div>

                    {/* Actions */}
                    <div className="pt-3 border-t border-neutral-100 flex justify-end gap-2.5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-sm disabled:opacity-50"
                        >
                            {loading ? 'Transferindo...' : 'Confirmar Transferência'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
