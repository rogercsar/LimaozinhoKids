import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useFeedback } from '@/components/ui/FeedbackModal';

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
    sale_id?: string;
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
    const { toast } = useFeedback();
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
            const { data: newTransaction, error } = await supabase
                .from('financial_transactions')
                .insert([{
                    description: data.description,
                    amount: data.amount,
                    type: data.type,
                    category: data.category,
                    date: data.date,
                    status: data.status,
                    payment_method: data.paymentMethod,
                    customer_name: data.customerName,
                    sale_id: data.sale_id
                }])
                .select()
                .single();

            if (error) throw error;
            if (newTransaction) setTransactions(prev => [newTransaction, ...prev]);
        } catch (error) {
            console.error('Error adding transaction:', error);
            toast.error('Erro ao salvar transação financeira.');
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
            // Map camelCase to snake_case for the database
            const mappedData: any = { ...data };
            
            if ('paymentMethod' in data) {
                mappedData.payment_method = data.paymentMethod;
                delete mappedData.paymentMethod;
            }
            if ('customerName' in data) {
                mappedData.customer_name = data.customerName;
                delete mappedData.customerName;
            }
            if ('sale_id' in data) {
                mappedData.sale_id = data.sale_id;
            }
            
            // Clean up any other potential fields that shouldn't be in the DB
            delete mappedData.id; 
            delete mappedData.installments; 
            delete mappedData.recurrence;

            const { error } = await supabase
                .from('financial_transactions')
                .update(mappedData)
                .eq('id', id);

            if (error) throw error;
            setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
        } catch (error) {
            console.error('Error updating transaction:', error);
            toast.error('Erro ao atualizar transação: ' + (error as any).message);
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

