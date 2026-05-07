'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useFinance } from '@/components/providers/FinanceProvider';

import { Bell, AlertTriangle, Calendar, Info, CheckCircle } from 'lucide-react';

export type NotificationType = 'warning' | 'info' | 'success' | 'alert';

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: NotificationType;
    date: string;
    read: boolean;
    actionUrl?: string;
}

interface NotificationContextType {
    notifications: Notification[];
    unreadCount: number;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
    clearAll: () => void;
    deleteNotification: (id: string) => void;
    addNotification: (notification: Omit<Notification, 'id' | 'date' | 'read'>) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
    const { transactions } = useFinance();
    const [notifications, setNotifications] = useState<Notification[]>([]);

    // Load notifications from multiple sources
    useEffect(() => {
        const checkNotifications = async () => {
            const newNotifications: Notification[] = [];

            // 1. Fetch persistent notifications from Database
            try {
                const { data: dbNotifications } = await supabase
                    .from('notifications')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(50)
                    .abortSignal(AbortSignal.timeout(5000));

                if (dbNotifications) {
                    dbNotifications.forEach((n: any) => {
                        newNotifications.push({
                            id: n.id,
                            title: n.title,
                            message: n.content,
                            type: n.type === 'cash_closure' ? 'success' : 'info',
                            date: n.created_at,
                            read: n.is_read,
                            actionUrl: n.type === 'cash_closure' ? '/dashboard/sales' : undefined
                        });
                    });
                }
            } catch (err) {
                console.error('Error fetching DB notifications:', err);
            }

            const toInsert: any[] = [];

            // 2. Check Financial Transactions
            const pendingTransactions = transactions.filter(t => t.status === 'pending');
            for (const trans of pendingTransactions) {
                const dueDate = new Date(trans.date);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const compareDate = new Date(dueDate);
                compareDate.setHours(0, 0, 0, 0);
                
                const diffTime = compareDate.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays <= 3) {
                    const isPayable = trans.type === 'expense';
                    const externalId = `${isPayable ? 'payable' : 'receivable'}-${trans.id}`;
                    const exists = newNotifications.some(n => n.id === externalId || n.message.includes(trans.description));
                    
                    if (!exists) {
                        const title = isPayable ? 'Conta a Pagar' : 'Conta a Receber';
                        let content = diffDays < 0 
                            ? `Atenção: A conta "${trans.description}" (R$ ${trans.amount}) está VENCIDA há ${Math.abs(diffDays)} dias.`
                            : diffDays === 0 
                                ? `Vence hoje: "${trans.description}" no valor de R$ ${trans.amount}.`
                                : `Vencimento próximo: "${trans.description}" (R$ ${trans.amount}) vence em ${diffDays} dias.`;

                        toInsert.push({
                            title,
                            content,
                            type: isPayable ? 'warning' : 'info',
                            data: { transaction_id: trans.id, external_id: externalId, category: isPayable ? 'payable' : 'receivable' }
                        });
                    }
                }
            }

            // 3. Check Low Stock
            try {
                const { data: lowStock } = await supabase.from('products').select('id, name, quantity').lte('quantity', 5);
                if (lowStock) {
                    for (const p of lowStock) {
                        const externalId = `stock-${p.id}`;
                        if (!newNotifications.some(n => n.id === externalId || n.message.includes(p.name))) {
                            toInsert.push({
                                title: 'Estoque Crítico',
                                content: `O produto "${p.name}" está com apenas ${p.quantity} unidades em estoque.`,
                                type: 'inventory_alert',
                                data: { product_id: p.id, external_id: externalId }
                            });
                        }
                    }
                }
            } catch (err) { console.error(err); }

            // 4. Check Birthdays
            try {
                const today = new Date();
                const { data: birthdays } = await supabase.from('customers').select('id, name, birth_date').not('birth_date', 'is', null);
                if (birthdays) {
                    for (const c of birthdays) {
                        const bDate = new Date(c.birth_date);
                        if (bDate.getUTCDate() === today.getDate() && bDate.getUTCMonth() === today.getMonth()) {
                            const externalId = `birthday-${c.id}-${today.toISOString().split('T')[0]}`;
                            if (!newNotifications.some(n => n.id === externalId || n.message.includes(c.name))) {
                                toInsert.push({
                                    title: 'Aniversário do Dia! 🎂',
                                    content: `Hoje é aniversário de "${c.name}". Que tal enviar uma mensagem especial?`,
                                    type: 'birthday',
                                    data: { customer_id: c.id, external_id: externalId }
                                });
                            }
                        }
                    }
                }
            } catch (err) { console.error(err); }

            // 5. Bulk Insert
            if (toInsert.length > 0) {
                try {
                    await supabase.from('notifications').insert(toInsert);
                } catch (err) { console.error('Bulk insert failed:', err); }
            }

            // 6. FINAL FETCH
            const { data: finalDb } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(50);
            if (finalDb) {
                const processed = finalDb.map((n: any) => ({
                    id: n.id,
                    title: n.title,
                    message: n.content,
                    type: (n.type === 'cash_closure' || n.type === 'success') ? 'success' : 
                          n.type === 'inventory_alert' ? 'alert' : 
                          n.type === 'warning' ? 'warning' : 'info',
                    date: n.created_at,
                    read: n.is_read,
                    actionUrl: n.type === 'cash_closure' ? '/dashboard/sales' : 
                               n.type === 'inventory_alert' ? `/dashboard/inventory/${n.data?.product_id || ''}` :
                               n.type === 'birthday' ? `/dashboard/customers/${n.data?.customer_id || ''}` :
                               (n.title.includes('Conta') || n.type === 'warning') ? '/dashboard/finance' : undefined
                }));

                setNotifications(prev => processed.map((newN: Notification) => {
                    const localN = prev.find(p => p.id === newN.id);
                    return (localN && localN.read && !newN.read) ? { ...newN, read: true } : newN;
                }));
            }
        };

        checkNotifications();
        const interval = setInterval(checkNotifications, 60000);
        return () => clearInterval(interval);
    }, [transactions?.length]); 


    const unreadCount = notifications.filter(n => !n.read).length;

    const markAsRead = async (id: string) => {
        // If it's a UUID (from DB), update DB
        if (id.length > 20) {
            await supabase.from('notifications').update({ is_read: true }).eq('id', id);
        }
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const markAllAsRead = async () => {
        // Pega apenas as que não foram lidas e têm ID do banco (UUID)
        const unreadIds = notifications.filter(n => !n.read && n.id.length > 20).map(n => n.id);
        
        if (unreadIds.length > 0) {
            try {
                // Executa a atualização individual para cada uma em paralelo
                // Já que o comando individual é o que está persistindo corretamente
                await Promise.all(
                    unreadIds.map(id => 
                        supabase.from('notifications').update({ is_read: true }).eq('id', id)
                    )
                );
            } catch (err) {
                console.error('Error in parallel mark as read:', err);
            }
        }
        
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const deleteNotification = async (id: string) => {
        try {
            // Only delete from DB if it's a persistent one (UUID length)
            if (id.length > 20) {
                await supabase.from('notifications').delete().eq('id', id);
            }
        } catch (err) {
            console.error('Error deleting notification:', err);
        }
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const clearAll = async () => {
        try {
            // Only delete from DB if they were persistent
            // Using a filter that is always true for UUIDs to satisfy Supabase
            await supabase
                .from('notifications')
                .delete()
                .neq('id', '00000000-0000-0000-0000-000000000000');
        } catch (err) {
            console.error('Error clearing notifications in DB:', err);
        }
        
        setNotifications([]);
    };

    const addNotification = (data: Omit<Notification, 'id' | 'date' | 'read'>) => {
        const newNotification: Notification = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            read: false,
            ...data
        };
        setNotifications(prev => [newNotification, ...prev]);
    };

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, clearAll, deleteNotification, addNotification }}>
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (context === undefined) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
}
