import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

export interface Installment {
    id?: string;
    number: number;
    value: number;
    dueDate: string;
    status: 'paid' | 'pending';
}

export interface Transaction {
    id: string;
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    status: 'paid' | 'pending';
    date: string;
    paymentMethod?: string;
    customerName?: string;
    recurrence?: 'none' | 'monthly' | 'weekly';
    installments?: Installment[];
}

interface FinanceContextType {
    transactions: Transaction[];
    loading: boolean;
    addTransaction: (data: Omit<Transaction, 'id'>) => Promise<void>;
    updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
    deleteTransaction: (id: string) => Promise<void>;
    updateTransactionStatus: (id: string, status: 'paid' | 'pending') => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: ReactNode }) {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('financial_transactions')
                .select('*')
                .order('date', { ascending: false });

            if (error) throw error;
            if (data) setTransactions(data);
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const addTransaction = async (data: Omit<Transaction, 'id'>) => {
        try {
            // Merge customer and payment info into description if they exist
            const enhancedDescription = `${data.description}${data.customerName ? ` - ${data.customerName}` : ''}${data.paymentMethod ? ` (${data.paymentMethod})` : ''}`;

            const { data: newTransaction, error } = await supabase
                .from('financial_transactions')
                .insert([{
                    description: enhancedDescription,
                    amount: data.amount,
                    type: data.type,
                    category: data.category,
                    date: data.date,
                    status: data.status
                }])
                .select()
                .single();

            if (error) throw error;
            if (newTransaction) setTransactions(prev => [newTransaction, ...prev]);
        } catch (error) {
            console.error('Error adding transaction:', error);
            alert('Erro ao salvar transação financeira. Verifique o console para mais detalhes.');
        }
    };


    const updateTransactionStatus = async (id: string, status: 'paid' | 'pending') => {
        try {
            const { error } = await supabase
                .from('financial_transactions')
                .update({ status })
                .eq('id', id);

            if (error) throw error;
            setTransactions(prev => prev.map(t => t.id === id ? { ...t, status } : t));
        } catch (error) {
            console.error('Error updating transaction status:', error);
        }
    };

    const updateTransaction = async (id: string, data: Partial<Transaction>) => {
        try {
            const { error } = await supabase
                .from('financial_transactions')
                .update(data)
                .eq('id', id);

            if (error) throw error;
            setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
        } catch (error) {
            console.error('Error updating transaction:', error);
        }
    };

    const deleteTransaction = async (id: string) => {
        try {
            const { error } = await supabase
                .from('financial_transactions')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setTransactions(prev => prev.filter(t => t.id !== id));
        } catch (error) {
            console.error('Error deleting transaction:', error);
        }
    };

    return (
        <FinanceContext.Provider value={{ 
            transactions, 
            loading,
            addTransaction, 
            updateTransactionStatus, 
            updateTransaction, 
            deleteTransaction 
        }}>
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

