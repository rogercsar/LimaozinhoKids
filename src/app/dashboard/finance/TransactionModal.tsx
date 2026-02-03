import { useState, useEffect } from 'react';
import { X, Calendar, DollarSign, Tag, Clock } from 'lucide-react';
import { useFinance, Transaction } from '@/components/providers/FinanceProvider';

interface TransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'income' | 'expense';
    initialData?: Transaction | null;
}

export function TransactionModal({ isOpen, onClose, type, initialData }: TransactionModalProps) {
    const { addTransaction, updateTransaction } = useFinance();
    const [formData, setFormData] = useState({
        description: initialData?.description || '',
        amount: initialData?.amount?.toString() || '',
        category: initialData?.category || '',
        date: initialData?.date || new Date().toISOString().split('T')[0],
        status: initialData?.status || 'paid',
        recurrence: initialData?.recurrence || 'none',
        customerName: initialData?.customerName || ''
    });

    // Reset form when initialData changes
    useEffect(() => {
        if (initialData) {
            setFormData({
                description: initialData.description,
                amount: initialData.amount.toString(),
                category: initialData.category,
                date: initialData.date,
                status: initialData.status,
                recurrence: initialData.recurrence || 'none',
                customerName: initialData.customerName || ''
            });
        } else {
            setFormData({
                description: '',
                amount: '',
                category: '',
                date: new Date().toISOString().split('T')[0],
                status: 'paid', // default status
                recurrence: 'none',
                customerName: ''
            });
        }
    }, [initialData, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const transactionData = {
            description: formData.description,
            amount: Number(formData.amount),
            type,
            category: formData.category || 'Outros',
            date: formData.date,
            status: formData.status as 'paid' | 'pending',
            recurrence: formData.recurrence as 'none' | 'monthly' | 'weekly',
            customerName: formData.customerName,
        };

        if (initialData) {
            updateTransaction(initialData.id, transactionData);
        } else {
            addTransaction(transactionData);
        }

        onClose();
        // Reset form
        setFormData({
            description: '',
            amount: '',
            category: '',
            date: new Date().toISOString().split('T')[0],
            status: 'paid',
            recurrence: 'none',
            customerName: ''
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
                <div className="p-6 border-b border-neutral-200 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-neutral-900">
                        Nova {type === 'income' ? 'Receita' : 'Despesa'}
                    </h3>
                    <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Descrição</label>
                        <input
                            type="text"
                            required
                            className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                            placeholder="Ex: Conta de Luz"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Valor (R$)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                                <input
                                    type="number"
                                    required
                                    step="0.01"
                                    className="w-full pl-9 px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                    placeholder="0.00"
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Categoria</label>
                            <div className="relative">
                                <Tag className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                                <select
                                    className="w-full pl-9 px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 appearance-none bg-white"
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                >
                                    <option value="">Selecione</option>
                                    <option value="Vendas">Vendas</option>
                                    <option value="Serviços">Serviços</option>
                                    <option value="Aluguel">Aluguel</option>
                                    <option value="Fornecedores">Fornecedores</option>
                                    <option value="Salários">Salários</option>
                                    <option value="Utilidades">Utilidades</option>
                                    <option value="Marketing">Marketing</option>
                                    <option value="Outros">Outros</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Data</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                                <input
                                    type="date"
                                    required
                                    className="w-full pl-9 px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Status</label>
                            <select
                                className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 bg-white"
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'paid' | 'pending' })}
                            >
                                <option value="paid">Pago / Recebido</option>
                                <option value="pending">Pendente / Agendado</option>
                            </select>
                        </div>
                    </div>

                    {formData.status === 'pending' && (
                        <div>
                            <label className="block text-sm font-medium text-neutral-700 mb-1">Recorrência</label>
                            <div className="relative">
                                <Clock className="absolute left-3 top-2.5 text-neutral-400" size={16} />
                                <select
                                    className="w-full pl-9 px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900 appearance-none bg-white"
                                    value={formData.recurrence}
                                    onChange={(e) => setFormData({ ...formData, recurrence: e.target.value as 'none' | 'monthly' | 'weekly' })}
                                >
                                    <option value="none">Uma vez</option>
                                    <option value="monthly">Mensal</option>
                                    <option value="weekly">Semanal</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-neutral-700 mb-1">Cliente / Fornecedor (Opcional)</label>
                        <input
                            type="text"
                            className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-neutral-900"
                            placeholder="Nome da pessoa ou empresa"
                            value={formData.customerName}
                            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors"
                        >
                            Salvar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
