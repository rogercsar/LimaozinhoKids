import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useFeedback } from '@/components/ui/FeedbackModal';

export interface Installment {
    id?: string;
    number: number;
    value: number;
    dueDate: string;
    status: 'paid' | 'pending';
}

export interface BankAccount {
    id: string;
    name: string;
    type: 'checking' | 'cash' | 'digital_wallet' | 'savings';
    bank_name?: string;
    agency?: string;
    account_number?: string;
    initial_balance: number;
    color?: string;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface CostCenter {
    id: string;
    code?: string;
    name: string;
    description?: string;
    is_active: boolean;
    created_at?: string;
}

export interface ChartOfAccount {
    id: string;
    code?: string;
    name: string;
    type: 'income' | 'expense' | 'cost';
    category_group?: string;
    cost_center_id?: string;
    is_active: boolean;
    created_at?: string;
}

export interface Transaction {
    id: string;
    description: string;
    amount: number;
    type: 'income' | 'expense' | 'transfer';
    category: string;
    status: 'paid' | 'pending';
    date: string;
    paymentMethod?: string;
    payment_method?: string;
    customerName?: string;
    customer_name?: string;
    recurrence?: 'none' | 'monthly' | 'weekly';
    installments?: Installment[];
    sale_id?: string;
    account_id?: string;
    destination_account_id?: string;
    chart_account_id?: string;
    cost_center_id?: string;
    document_number?: string;
    due_date?: string;
    created_at?: string;
}

interface FinanceContextType {
    transactions: Transaction[];
    bankAccounts: BankAccount[];
    costCenters: CostCenter[];
    chartOfAccounts: ChartOfAccount[];
    loading: boolean;
    missingTables: boolean;
    // Transaction actions
    addTransaction: (data: Omit<Transaction, 'id'>) => Promise<Transaction | null>;
    updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
    deleteTransaction: (id: string) => Promise<void>;
    updateTransactionStatus: (id: string, status: 'paid' | 'pending') => Promise<void>;
    transferFunds: (data: {
        fromAccountId: string;
        toAccountId: string;
        amount: number;
        date: string;
        description?: string;
        status?: 'paid' | 'pending';
    }) => Promise<void>;
    // Balance calculation helpers
    getAccountBalance: (accountId: string) => number;
    getTotalBalance: () => number;
    // Bank Account CRUD
    addBankAccount: (data: Omit<BankAccount, 'id'>) => Promise<BankAccount | null>;
    updateBankAccount: (id: string, data: Partial<BankAccount>) => Promise<void>;
    deleteBankAccount: (id: string) => Promise<void>;
    // Cost Center CRUD
    addCostCenter: (data: Omit<CostCenter, 'id'>) => Promise<CostCenter | null>;
    updateCostCenter: (id: string, data: Partial<CostCenter>) => Promise<void>;
    deleteCostCenter: (id: string) => Promise<void>;
    // Chart of Accounts CRUD
    addChartAccount: (data: Omit<ChartOfAccount, 'id'>) => Promise<ChartOfAccount | null>;
    updateChartAccount: (id: string, data: Partial<ChartOfAccount>) => Promise<void>;
    deleteChartAccount: (id: string) => Promise<void>;
    // Refresh all
    refreshFinanceData: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: ReactNode }) {
    const { toast } = useFeedback();
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
    const [costCenters, setCostCenters] = useState<CostCenter[]>([]);
    const [chartOfAccounts, setChartOfAccounts] = useState<ChartOfAccount[]>([]);
    const [loading, setLoading] = useState(true);
    const [missingTables, setMissingTables] = useState(false);

    const fetchAllData = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch Transactions
            const { data: transData, error: transError } = await supabase
                .from('financial_transactions')
                .select('*')
                .order('date', { ascending: false });

            if (transError) {
                console.error('Error fetching transactions:', transError);
            } else if (transData) {
                // Normalize property names so both camelCase and snake_case work
                const normalized = transData.map((t: any) => ({
                    ...t,
                    paymentMethod: t.payment_method || t.paymentMethod,
                    customerName: t.customer_name || t.customerName
                }));
                setTransactions(normalized);
            }

            // Fetch Bank Accounts
            const { data: accountsData, error: accountsError } = await supabase
                .from('bank_accounts')
                .select('*')
                .order('name', { ascending: true });

            if (accountsError) {
                // If table doesn't exist yet, flag missingTables
                if (accountsError.code === '42P01') {
                    setMissingTables(true);
                }
            } else if (accountsData) {
                setBankAccounts(accountsData);
            }

            // Fetch Cost Centers
            const { data: costData, error: costError } = await supabase
                .from('cost_centers')
                .select('*')
                .order('name', { ascending: true });

            if (!costError && costData) {
                setCostCenters(costData);
            }

            // Fetch Chart of Accounts
            const { data: chartData, error: chartError } = await supabase
                .from('chart_of_accounts')
                .select('*')
                .order('code', { ascending: true });

            if (!chartError && chartData) {
                setChartOfAccounts(chartData);
            }

        } catch (error) {
            console.error('Error fetching finance data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    // Helpers to calculate balances
    const getAccountBalance = useCallback((accountId: string) => {
        const account = bankAccounts.find(a => a.id === accountId);
        const initial = Number(account?.initial_balance || 0);

        const paidTransactions = transactions.filter(t => t.status === 'paid');

        let incomeSum = 0;
        let expenseSum = 0;
        let transferInSum = 0;
        let transferOutSum = 0;

        for (const t of paidTransactions) {
            const amount = Number(t.amount || 0);
            if (t.type === 'income' && t.account_id === accountId) {
                incomeSum += amount;
            } else if ((t.type === 'expense' || (t.type as string) === 'cost') && t.account_id === accountId) {
                expenseSum += amount;
            } else if (t.type === 'transfer') {
                if (t.account_id === accountId) {
                    transferOutSum += amount;
                }
                if (t.destination_account_id === accountId) {
                    transferInSum += amount;
                }
            }
        }

        return initial + incomeSum - expenseSum + transferInSum - transferOutSum;
    }, [bankAccounts, transactions]);

    const getTotalBalance = useCallback(() => {
        if (bankAccounts.length === 0) {
            // Fallback: If no bank accounts are registered, balance is simple income - expense
            const inc = transactions.filter(t => t.type === 'income' && t.status === 'paid').reduce((acc, t) => acc + Number(t.amount || 0), 0);
            const exp = transactions.filter(t => (t.type === 'expense' || (t.type as string) === 'cost') && t.status === 'paid').reduce((acc, t) => acc + Number(t.amount || 0), 0);
            return inc - exp;
        }
        return bankAccounts.reduce((total, acc) => total + getAccountBalance(acc.id), 0);
    }, [bankAccounts, transactions, getAccountBalance]);

    // Transaction functions
    const addTransaction = async (data: Omit<Transaction, 'id'>): Promise<Transaction | null> => {
        try {
            const insertPayload: any = {
                description: data.description,
                amount: data.amount,
                type: data.type,
                category: data.category || 'Outros',
                date: data.date,
                status: data.status || 'paid',
                payment_method: data.paymentMethod || data.payment_method,
                customer_name: data.customerName || data.customer_name,
                sale_id: data.sale_id || null,
                account_id: data.account_id || null,
                destination_account_id: data.destination_account_id || null,
                chart_account_id: data.chart_account_id || null,
                cost_center_id: data.cost_center_id || null,
                document_number: data.document_number || null,
                due_date: data.due_date || null
            };

            const { data: newTransaction, error } = await supabase
                .from('financial_transactions')
                .insert([insertPayload])
                .select()
                .single();

            if (error) throw error;
            if (newTransaction) {
                const normalized = {
                    ...newTransaction,
                    paymentMethod: newTransaction.payment_method,
                    customerName: newTransaction.customer_name
                };
                setTransactions(prev => [normalized, ...prev]);
                return normalized;
            }
            return null;
        } catch (error) {
            console.error('Error adding transaction:', error);
            toast.error('Erro ao salvar transação financeira.');
            return null;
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
            toast.error('Erro ao atualizar status da transação.');
        }
    };

    const updateTransaction = async (id: string, data: Partial<Transaction>) => {
        try {
            const mappedData: any = { ...data };

            if ('paymentMethod' in data) {
                mappedData.payment_method = data.paymentMethod;
                delete mappedData.paymentMethod;
            }
            if ('customerName' in data) {
                mappedData.customer_name = data.customerName;
                delete mappedData.customerName;
            }
            delete mappedData.id;
            delete mappedData.installments;
            delete mappedData.recurrence;

            const { error } = await supabase
                .from('financial_transactions')
                .update(mappedData)
                .eq('id', id);

            if (error) throw error;
            setTransactions(prev => prev.map(t => {
                if (t.id === id) {
                    return {
                        ...t,
                        ...data,
                        paymentMethod: ('paymentMethod' in data ? data.paymentMethod : t.paymentMethod) || ('payment_method' in mappedData ? mappedData.payment_method : t.payment_method),
                        customerName: ('customerName' in data ? data.customerName : t.customerName) || ('customer_name' in mappedData ? mappedData.customer_name : t.customer_name)
                    };
                }
                return t;
            }));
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
            toast.error('Erro ao excluir transação.');
        }
    };

    const transferFunds = async ({
        fromAccountId,
        toAccountId,
        amount,
        date,
        description,
        status = 'paid'
    }: {
        fromAccountId: string;
        toAccountId: string;
        amount: number;
        date: string;
        description?: string;
        status?: 'paid' | 'pending';
    }) => {
        try {
            const fromAccount = bankAccounts.find(a => a.id === fromAccountId);
            const toAccount = bankAccounts.find(a => a.id === toAccountId);

            const desc = description || `Transferência: ${fromAccount?.name || 'Origem'} ➔ ${toAccount?.name || 'Destino'}`;

            await addTransaction({
                description: desc,
                amount,
                type: 'transfer',
                category: 'Transferência entre Contas',
                status,
                date,
                account_id: fromAccountId,
                destination_account_id: toAccountId,
                paymentMethod: 'Transferência'
            });

            toast.success('Transferência registrada com sucesso!');
        } catch (error) {
            console.error('Error transferring funds:', error);
            toast.error('Erro ao registrar transferência.');
        }
    };

    // Bank Accounts CRUD
    const addBankAccount = async (data: Omit<BankAccount, 'id'>): Promise<BankAccount | null> => {
        try {
            const { data: created, error } = await supabase
                .from('bank_accounts')
                .insert([{
                    name: data.name,
                    type: data.type,
                    bank_name: data.bank_name || null,
                    agency: data.agency || null,
                    account_number: data.account_number || null,
                    initial_balance: Number(data.initial_balance || 0),
                    color: data.color || '#65B32E',
                    is_active: data.is_active ?? true
                }])
                .select()
                .single();

            if (error) throw error;
            if (created) {
                setBankAccounts(prev => [...prev, created]);
                toast.success('Conta bancária cadastrada!');
                return created;
            }
            return null;
        } catch (error) {
            console.error('Error adding bank account:', error);
            toast.error('Erro ao cadastrar conta bancária.');
            return null;
        }
    };

    const updateBankAccount = async (id: string, data: Partial<BankAccount>) => {
        try {
            const { error } = await supabase
                .from('bank_accounts')
                .update({ ...data, updated_at: new Date().toISOString() })
                .eq('id', id);

            if (error) throw error;
            setBankAccounts(prev => prev.map(a => a.id === id ? { ...a, ...data } : a));
            toast.success('Conta atualizada!');
        } catch (error) {
            console.error('Error updating bank account:', error);
            toast.error('Erro ao atualizar conta.');
        }
    };

    const deleteBankAccount = async (id: string) => {
        try {
            const { error } = await supabase
                .from('bank_accounts')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setBankAccounts(prev => prev.filter(a => a.id !== id));
            toast.success('Conta removida!');
        } catch (error) {
            console.error('Error deleting bank account:', error);
            toast.error('Erro ao excluir conta bancária.');
        }
    };

    // Cost Centers CRUD
    const addCostCenter = async (data: Omit<CostCenter, 'id'>): Promise<CostCenter | null> => {
        try {
            const { data: created, error } = await supabase
                .from('cost_centers')
                .insert([{
                    code: data.code || null,
                    name: data.name,
                    description: data.description || null,
                    is_active: data.is_active ?? true
                }])
                .select()
                .single();

            if (error) throw error;
            if (created) {
                setCostCenters(prev => [...prev, created]);
                toast.success('Centro de custo criado!');
                return created;
            }
            return null;
        } catch (error) {
            console.error('Error adding cost center:', error);
            toast.error('Erro ao criar centro de custo.');
            return null;
        }
    };

    const updateCostCenter = async (id: string, data: Partial<CostCenter>) => {
        try {
            const { error } = await supabase
                .from('cost_centers')
                .update(data)
                .eq('id', id);

            if (error) throw error;
            setCostCenters(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
            toast.success('Centro de custo atualizado!');
        } catch (error) {
            console.error('Error updating cost center:', error);
            toast.error('Erro ao atualizar centro de custo.');
        }
    };

    const deleteCostCenter = async (id: string) => {
        try {
            const { error } = await supabase
                .from('cost_centers')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setCostCenters(prev => prev.filter(c => c.id !== id));
            toast.success('Centro de custo removido!');
        } catch (error) {
            console.error('Error deleting cost center:', error);
            toast.error('Erro ao excluir centro de custo.');
        }
    };

    // Chart of Accounts CRUD
    const addChartAccount = async (data: Omit<ChartOfAccount, 'id'>): Promise<ChartOfAccount | null> => {
        try {
            const { data: created, error } = await supabase
                .from('chart_of_accounts')
                .insert([{
                    code: data.code || null,
                    name: data.name,
                    type: data.type || 'expense',
                    category_group: data.category_group || null,
                    cost_center_id: data.cost_center_id || null,
                    is_active: data.is_active ?? true
                }])
                .select()
                .single();

            if (error) throw error;
            if (created) {
                setChartOfAccounts(prev => [...prev, created]);
                toast.success('Item do plano de contas adicionado!');
                return created;
            }
            return null;
        } catch (error) {
            console.error('Error adding chart account:', error);
            toast.error('Erro ao adicionar conta no plano de contas.');
            return null;
        }
    };

    const updateChartAccount = async (id: string, data: Partial<ChartOfAccount>) => {
        try {
            const { error } = await supabase
                .from('chart_of_accounts')
                .update(data)
                .eq('id', id);

            if (error) throw error;
            setChartOfAccounts(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
            toast.success('Plano de contas atualizado!');
        } catch (error) {
            console.error('Error updating chart account:', error);
            toast.error('Erro ao atualizar item do plano de contas.');
        }
    };

    const deleteChartAccount = async (id: string) => {
        try {
            const { error } = await supabase
                .from('chart_of_accounts')
                .delete()
                .eq('id', id);

            if (error) throw error;
            setChartOfAccounts(prev => prev.filter(c => c.id !== id));
            toast.success('Item removido do plano de contas!');
        } catch (error) {
            console.error('Error deleting chart account:', error);
            toast.error('Erro ao excluir item do plano de contas.');
        }
    };

    return (
        <FinanceContext.Provider value={{
            transactions,
            bankAccounts,
            costCenters,
            chartOfAccounts,
            loading,
            missingTables,
            addTransaction,
            updateTransactionStatus,
            updateTransaction,
            deleteTransaction,
            transferFunds,
            getAccountBalance,
            getTotalBalance,
            addBankAccount,
            updateBankAccount,
            deleteBankAccount,
            addCostCenter,
            updateCostCenter,
            deleteCostCenter,
            addChartAccount,
            updateChartAccount,
            deleteChartAccount,
            refreshFinanceData: fetchAllData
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
