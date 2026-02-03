'use client';
import { createContext, useContext, useState, ReactNode } from 'react';

export interface Installment {
    number: number;
    value: number;
    dueDate: string;
    status: 'paid' | 'pending';
}

export interface Transaction {
    id: number;
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    status: 'paid' | 'pending';
    date: string; // For pending, this is the due date
    paymentMethod?: string;
    customerName?: string;
    recurrence?: 'none' | 'monthly' | 'weekly';
    installments?: Installment[];
}

interface FinanceContextType {
    transactions: Transaction[];
    addTransaction: (data: Omit<Transaction, 'id'>) => void;
    updateTransaction: (id: number, data: Partial<Transaction>) => void;
    deleteTransaction: (id: number) => void;
    updateTransactionStatus: (id: number, status: 'paid' | 'pending') => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: ReactNode }) {
    const [transactions, setTransactions] = useState<Transaction[]>([
        { id: 1, type: 'income', category: 'Vendas', status: 'paid', description: 'Venda #1234', amount: 150.00, date: '2024-03-20', paymentMethod: 'pix', customerName: 'Maria Silva' },
        { id: 2, type: 'expense', category: 'Suprimentos', status: 'paid', description: 'Compra de Etiquetas', amount: 45.90, date: '2024-03-19' },
        {
            id: 3,
            type: 'income',
            category: 'Vendas',
            status: 'paid',
            description: 'Venda #1233',
            amount: 300.00,
            date: '2024-03-19',
            paymentMethod: 'credito',
            customerName: 'João Souza',
            installments: [
                { number: 1, value: 100.00, status: 'paid', dueDate: '2024-04-19' },
                { number: 2, value: 100.00, status: 'pending', dueDate: '2024-05-19' },
                { number: 3, value: 100.00, status: 'pending', dueDate: '2024-06-19' },
            ]
        },
        { id: 4, type: 'expense', category: 'Utilidades', status: 'paid', description: 'Conta de Luz', amount: 350.00, date: '2024-03-15' },
        // Scheduled / Pending
        { id: 5, type: 'expense', category: 'Aluguel', status: 'pending', description: 'Aluguel Loja', amount: 1200.00, date: '2024-04-05', recurrence: 'monthly' },
        { id: 6, type: 'expense', category: 'Internet', status: 'pending', description: 'Internet Fibra', amount: 99.90, date: '2024-04-10', recurrence: 'monthly' },
        { id: 7, type: 'income', category: 'Vendas', status: 'pending', description: 'Recebimento Parceiro X', amount: 500.00, date: '2024-04-01' },
    ]);

    const addTransaction = (data: Omit<Transaction, 'id'>) => {
        const newTransaction = {
            id: Date.now(),
            ...data
        };
        setTransactions(prev => [newTransaction, ...prev]);
    };

    const updateTransactionStatus = (id: number, status: 'paid' | 'pending') => {
        setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    };

    const updateTransaction = (id: number, data: Partial<Transaction>) => {
        setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
    };

    const deleteTransaction = (id: number) => {
        setTransactions(prev => prev.filter(t => t.id !== id));
    };

    return (
        <FinanceContext.Provider value={{ transactions, addTransaction, updateTransactionStatus, updateTransaction, deleteTransaction }}>
            {children}
        </FinanceContext.Provider>
    );
}

export function useFinance() {
    const context = useContext(FinanceContext);
    if (context === undefined) {
        throw new Error('useFinance must be used within a FinanceProvider');
    }
    return context;
}
