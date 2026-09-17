'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useFinance } from '@/components/providers/FinanceProvider';

import { Bell, AlertTriangle, Calendar, Info, CheckCircle } from 'lucide-react';

export type NotificationType = 'warning' | 'info' | 'success' | 'alert' | 'order';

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
                        const msg = n.message || n.content || '';
                        newNotifications.push({
                            id: n.id,
                            title: n.title,
                            message: msg,
                            type: (n.type === 'cash_closure' || n.type === 'success') ? 'success' : 
                                  (n.type === 'inventory_alert' || n.type === 'alert') ? 'alert' : 
                                  n.type === 'warning' ? 'warning' : 'info',
                            date: n.created_at,
                            read: Boolean(n.is_read ?? n.read),
                            actionUrl: n.type === 'cash_closure' ? '/dashboard/sales' : 
                                       (n.type === 'inventory_alert' || n.type === 'alert') ? '/dashboard/inventory' :
                                       n.type === 'birthday' ? '/dashboard/customers' :
                                       (n.title?.includes('Conta') || n.type === 'warning') ? '/dashboard/finance' : undefined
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
                        const content = diffDays < 0 
                            ? `Atenção: A conta "${trans.description}" (R$ ${trans.amount}) está VENCIDA há ${Math.abs(diffDays)} dias.`
                            : diffDays === 0 
                                ? `Vence hoje: "${trans.description}" no valor de R$ ${trans.amount}.`
                                : `Vencimento próximo: "${trans.description}" (R$ ${trans.amount}) vence em ${diffDays} dias.`;

                        toInsert.push({
                            title,
                            message: content,
                            type: isPayable ? 'warning' : 'info',
                            is_read: false
                        });

                        newNotifications.push({
                            id: externalId,
                            title,
                            message: content,
                            type: isPayable ? 'warning' : 'info',
                            date: new Date().toISOString(),
                            read: false,
                            actionUrl: '/dashboard/finance'
                        });
                    }
                }
            }

            // 3. Check Low Stock (0 ou menor que o estoque mínimo)
            try {
                const { data: lowStock } = await supabase
                    .from('products')
                    .select('id, name, quantity, stock_quantity, min_stock, min_stock_alert');

                if (lowStock) {
                    for (const p of lowStock) {
                        const qty = (typeof p.stock_quantity === 'number') ? p.stock_quantity : (p.quantity ?? 0);
                        const minThreshold = p.min_stock_alert ?? p.min_stock ?? 0;
                        const isZero = qty <= 0;
                        const isLow = qty <= minThreshold && !isZero;

                        if (isZero || isLow) {
                            const externalId = `stock-${p.id}`;
                            const exists = newNotifications.some(n => n.id === externalId || n.message.includes(p.name));
                            if (!exists) {
                                const title = isZero ? 'Estoque Zerado' : 'Estoque Baixo';
                                const content = isZero 
                                    ? `O produto "${p.name}" está com estoque zerado (0 un).`
                                    : `O produto "${p.name}" atingiu o estoque mínimo (${qty} un restantes).`;

                                toInsert.push({
                                    title,
                                    message: content,
                                    type: 'inventory_alert',
                                    is_read: false
                                });

                                newNotifications.push({
                                    id: externalId,
                                    title,
                                    message: content,
                                    type: 'alert',
                                    date: new Date().toISOString(),
                                    read: false,
                                    actionUrl: '/dashboard/inventory'
                                });
                            }
                        }
                    }
                }
            } catch (err) { console.error('Error checking stock:', err); }

            // 4. Check Birthdays
            try {
                const today = new Date();
                const todayDay = today.getDate();
                const todayMonth = today.getMonth();

                const { data: birthdays } = await supabase
                    .from('customers')
                    .select('id, name, birth_date')
                    .not('birth_date', 'is', null);

                if (birthdays) {
                    for (const c of birthdays) {
                        if (!c.birth_date) continue;
                        const parts = c.birth_date.split('-');
                        let isBirthday = false;
                        if (parts.length >= 3) {
                            const bMonth = parseInt(parts[1], 10) - 1;
                            const bDay = parseInt(parts[2].slice(0, 2), 10);
                            isBirthday = bDay === todayDay && bMonth === todayMonth;
                        } else {
                            const bDate = new Date(c.birth_date);
                            isBirthday = bDate.getDate() === todayDay && bDate.getMonth() === todayMonth;
                        }

                        if (isBirthday) {
                            const externalId = `birthday-${c.id}-${today.toISOString().split('T')[0]}`;
                            const exists = newNotifications.some(n => n.id === externalId || n.message.includes(c.name));
                            if (!exists) {
                                const title = 'Aniversário do Dia! 🎂';
                                const content = `Hoje é aniversário de "${c.name}". Que tal enviar uma mensagem especial?`;
                                
                                toInsert.push({
                                    title,
                                    message: content,
                                    type: 'birthday',
                                    is_read: false
                                });

                                newNotifications.push({
                                    id: externalId,
                                    title,
                                    message: content,
                                    type: 'info',
                                    date: new Date().toISOString(),
                                    read: false,
                                    actionUrl: '/dashboard/customers'
                                });
                            }
                        }
                    }
                }
            } catch (err) { console.error('Error checking birthdays:', err); }

            // 5. Check Recent Online Sales (últimas 48h)
            try {
                const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
                const { data: recentOnlineSales } = await supabase
                    .from('sales')
                    .select('id, total_amount, payment_method, payment_details, created_at, notes')
                    .or('payment_method.eq.pagbank_online,notes.ilike.%online%')
                    .gte('created_at', twoDaysAgo)
                    .order('created_at', { ascending: false })
                    .limit(10);

                if (recentOnlineSales) {
                    for (const sale of recentOnlineSales) {
                        const refId = sale.payment_details?.reference_id || sale.id.slice(0, 8);
                        const clientName = sale.payment_details?.customer_name || 'Cliente Online';
                        const amount = Number(sale.total_amount || 0).toFixed(2);
                        const externalId = `sale-${sale.id}`;

                        const exists = newNotifications.some(n => 
                            n.id === externalId || 
                            n.message.includes(refId) || 
                            (n.message.includes(clientName) && n.message.includes(amount))
                        );

                        if (!exists) {
                            const title = 'Novo Pedido Online! 🛒';
                            const message = `Cliente "${clientName}" realizou um pedido de R$ ${amount} no catálogo online. Ref: ${refId}`;

                            toInsert.push({
                                title,
                                message,
                                type: 'online_order',
                                is_read: false
                            });

                            newNotifications.push({
                                id: externalId,
                                title,
                                message,
                                type: 'order',
                                date: sale.created_at,
                                read: false,
                                actionUrl: '/dashboard/sales'
                            });
                        }
                    }
                }
            } catch (err) { console.error('Error checking online sales:', err); }

            // 6. Bulk Insert no Banco
            if (toInsert.length > 0) {
                try {
                    await supabase.from('notifications').insert(toInsert);
                } catch (err) { console.error('Bulk insert failed:', err); }
            }

            // 7. Sincronização final
            try {
                const { data: finalDb } = await supabase
                    .from('notifications')
                    .select('*')
                    .order('created_at', { ascending: false })
                    .limit(50);

                if (finalDb && finalDb.length > 0) {
                    const processed = finalDb.map((n: any) => ({
                        id: n.id,
                        title: n.title,
                        message: n.message || n.content || '',
                        type: (n.type === 'online_order' || n.type === 'order') ? 'order' :
                              (n.type === 'cash_closure' || n.type === 'success') ? 'success' : 
                              (n.type === 'inventory_alert' || n.type === 'alert') ? 'alert' : 
                              n.type === 'warning' ? 'warning' : 'info',
                        date: n.created_at,
                        read: Boolean(n.is_read ?? n.read),
                        actionUrl: (n.type === 'online_order' || n.type === 'order') ? '/dashboard/sales' :
                                   n.type === 'cash_closure' ? '/dashboard/sales' : 
                                   (n.type === 'inventory_alert' || n.type === 'alert') ? '/dashboard/inventory' :
                                   n.type === 'birthday' ? '/dashboard/customers' :
                                   (n.title?.includes('Conta') || n.type === 'warning') ? '/dashboard/finance' : undefined
                    }));

                    // Preserva estado de lidas localmente
                    setNotifications(prev => {
                        return processed.map((newN: Notification) => {
                            const localN = prev.find(p => p.id === newN.id);
                            return (localN && localN.read && !newN.read) ? { ...newN, read: true } : newN;
                        });
                    });
                } else if (newNotifications.length > 0) {
                    // Fallback imediato para garantir exibição visual
                    setNotifications(prev => {
                        return newNotifications.map(newN => {
                            const localN = prev.find(p => p.id === newN.id || p.message === newN.message);
                            return localN && localN.read ? { ...newN, read: true } : newN;
                        });
                    });
                }
            } catch (err) {
                if (newNotifications.length > 0) {
                    setNotifications(newNotifications);
                }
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
            try {
                await supabase.from('notifications').update({ is_read: true, read: true }).eq('id', id);
            } catch (err) {
                console.error('Error marking notification as read in DB:', err);
            }
        }
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const markAllAsRead = async () => {
        const unreadIds = notifications.filter(n => !n.read && n.id.length > 20).map(n => n.id);
        
        if (unreadIds.length > 0) {
            try {
                await Promise.all(
                    unreadIds.map(id => 
                        supabase.from('notifications').update({ is_read: true, read: true }).eq('id', id)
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
