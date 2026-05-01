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

            // 1. Check Accounts Payable (FinanceProvider already has real data)
            const pendingExpenses = transactions.filter(t =>
                t.type === 'expense' &&
                t.status === 'pending'
            );

            pendingExpenses.forEach((expense: any) => {
                const dueDate = new Date(expense.date);

                const today = new Date();
                const diffTime = dueDate.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays >= 0 && diffDays <= 3) {
                    newNotifications.push({
                        id: `bill-${expense.id}`,
                        title: 'Conta Vencendo',
                        message: `A conta "${expense.description}" no valor de R$ ${expense.amount} vence ${diffDays === 0 ? 'hoje' : `em ${diffDays} dias`}.`,
                        type: 'warning',
                        date: new Date().toISOString(),
                        read: false,
                        actionUrl: '/dashboard/finance'
                    });
                }
            });

            // 2. Check Low Stock from Database
            try {
                const { data: lowStock } = await supabase
                    .from('products')
                    .select('name, quantity')
                    .lte('quantity', 5);

                if (lowStock) {
                    lowStock.forEach((p: any) => {
                        newNotifications.push({
                            id: `stock-${p.name}`,
                            title: 'Estoque Crítico',
                            message: `O produto "${p.name}" está com apenas ${p.quantity} unidades em estoque.`,
                            type: 'alert',
                            date: new Date().toISOString(),
                            read: false,
                            actionUrl: '/dashboard/inventory'
                        });
                    });
                }
            } catch (err) {
                console.error('Error checking stock notifications:', err);
            }

            // 3. Check Customer Birthdays
            try {
                const today = new Date();
                const { data: birthdays } = await supabase
                    .from('customers')
                    .select('name, birth_date')
                    .not('birth_date', 'is', null);

                if (birthdays) {
                    birthdays.forEach((c: any) => {
                        const bDate = new Date(c.birth_date);
                        // Ajuste de fuso horário para comparação de data
                        const bDay = bDate.getUTCDate();
                        const bMonth = bDate.getUTCMonth();
                        const tDay = today.getDate();
                        const tMonth = today.getMonth();

                        if (bDay === tDay && bMonth === tMonth) {
                            newNotifications.push({
                                id: `birthday-${c.name}`,
                                title: 'Aniversário do Dia! 🎂',
                                message: `Hoje é aniversário de "${c.name}". Que tal enviar uma mensagem especial?`,
                                type: 'info',
                                date: new Date().toISOString(),
                                read: false,
                                actionUrl: '/dashboard/customers'
                            });
                        }
                    });
                }
            } catch (err) {
                console.error('Error checking birthday notifications:', err);
            }

            // 4. Check Inactive Customers (90+ days without purchase)
            try {
                const ninetyDaysAgo = new Date();
                ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

                const { data: salesData } = await supabase.from('sales').select('customer_id, created_at').order('created_at', { ascending: false });
                const { data: customersData } = await supabase.from('customers').select('id, name');

                if (salesData && customersData) {
                    const latestSales = new Map();
                    salesData.forEach((sale: any) => {
                        if (sale.customer_id && !latestSales.has(sale.customer_id)) {
                            latestSales.set(sale.customer_id, new Date(sale.created_at));
                        }
                    });

                    let inactiveCount = 0;
                    customersData.forEach((c: any) => {
                        const lastSaleDate = latestSales.get(c.id);
                        if (!lastSaleDate || lastSaleDate < ninetyDaysAgo) {
                            inactiveCount++;
                        }
                    });

                    if (inactiveCount > 0) {
                        newNotifications.push({
                            id: `inactive-customers-${new Date().toISOString().split('T')[0]}`,
                            title: 'Saudade dos Clientes! 💬',
                            message: `Você tem ${inactiveCount} cliente(s) que não compram há mais de 90 dias. Que tal mandar um WhatsApp?`,
                            type: 'warning',
                            date: new Date().toISOString(),
                            read: false,
                            actionUrl: '/dashboard/customers'
                        });
                    }
                }
            } catch (err) {
                console.error('Error checking inactive customers:', err);
            }

            setNotifications(prev => {
                const existingIds = prev.map(n => n.id);
                const uniqueNew = newNotifications.filter(n => !existingIds.includes(n.id));
                return [...uniqueNew, ...prev];
            });
        };

        checkNotifications();
    }, [transactions]); 


    const unreadCount = notifications.filter(n => !n.read).length;

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const clearAll = () => {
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
        <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, clearAll, addNotification }}>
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
