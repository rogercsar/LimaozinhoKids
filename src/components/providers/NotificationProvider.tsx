'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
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

    // Load initial mock notifications and check finance
    useEffect(() => {
        const newNotifications: Notification[] = [];

        // 1. Check Accounts Payable (Bills due in 3 days)
        const pendingExpenses = transactions.filter(t =>
            t.type === 'expense' &&
            t.status === 'pending'
        );

        pendingExpenses.forEach(expense => {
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

        // 2. Mock Birthdays
        newNotifications.push({
            id: 'bday-1',
            title: 'Aniversariante do Dia',
            message: 'Hoje é aniversário do cliente João Silva! 🎉',
            type: 'success',
            date: new Date().toISOString(),
            read: false,
            actionUrl: '/dashboard/customers'
        });

        // 3. System Info
        newNotifications.push({
            id: 'sys-1',
            title: 'Atualização do Sistema',
            message: 'Novas funcionalidades de relatórios foram adicionadas.',
            type: 'info',
            date: new Date().toISOString(),
            read: false // Already read logic could be improved with local storage
        });

        setNotifications(prev => {
            // Merge enabling to avoid duplicates if ID exists
            const existingIds = prev.map(n => n.id);
            const uniqueNew = newNotifications.filter(n => !existingIds.includes(n.id));
            return [...uniqueNew, ...prev];
        });

    }, [transactions]); // Re-run when transactions change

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
