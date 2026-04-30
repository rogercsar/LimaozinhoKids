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
                    .select('name, stock_quantity')
                    .lte('stock_quantity', 5);

                if (lowStock) {
                    lowStock.forEach((p: any) => {

                        newNotifications.push({
                            id: `stock-${p.name}`,
                            title: 'Estoque Crítico',
                            message: `O produto "${p.name}" está com apenas ${p.stock_quantity} unidades em estoque.`,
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
