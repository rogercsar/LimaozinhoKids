'use client';

import { useState, useRef, useEffect } from 'react';
import { Bell, Check, Trash2, X, AlertTriangle, Info, CheckCircle, Calendar } from 'lucide-react';
import { useNotifications, Notification, NotificationType } from '@/components/providers/NotificationProvider';
import Link from 'next/link';

export function NotificationCenter() {
    const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const getIcon = (type: NotificationType) => {
        switch (type) {
            case 'warning': return <AlertTriangle size={16} className="text-amber-500" />;
            case 'success': return <CheckCircle size={16} className="text-green-500" />;
            case 'alert': return <AlertTriangle size={16} className="text-red-500" />;
            default: return <Info size={16} className="text-blue-500" />;
        }
    };

    const getBgColor = (type: NotificationType) => {
        switch (type) {
            case 'warning': return 'bg-amber-50 border-amber-100';
            case 'success': return 'bg-green-50 border-green-100';
            case 'alert': return 'bg-red-50 border-red-100';
            default: return 'bg-blue-50 border-blue-100';
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-neutral-600 hover:bg-neutral-100 rounded-full transition-colors"
            >
                <Bell size={24} />
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-5 w-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white rounded-xl shadow-2xl border border-neutral-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 origin-top-right">
                    <div className="p-4 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/50">
                        <h3 className="font-bold text-neutral-900">Notificações</h3>
                        <div className="flex gap-2">
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                >
                                    <Check size={14} /> Marcar lidas
                                </button>
                            )}
                            {notifications.length > 0 && (
                                <button
                                    onClick={clearAll}
                                    className="text-xs font-medium text-neutral-500 hover:text-red-600 flex items-center gap-1"
                                >
                                    <Trash2 size={14} /> Limpar
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="max-h-[400px] overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="p-8 text-center text-neutral-500">
                                <Bell size={32} className="mx-auto mb-2 opacity-20" />
                                <p className="text-sm">Nenhuma notificação por enquanto.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-neutral-100">
                                {notifications.map(notification => (
                                    <div
                                        key={notification.id}
                                        className={`p-4 hover:bg-neutral-50 transition-colors ${!notification.read ? 'bg-blue-50/30' : ''}`}
                                    >
                                        <div className="flex gap-3">
                                            <div className={`mt-0.5 h-8 w-8 rounded-full flex items-center justify-center shrink-0 border ${getBgColor(notification.type)}`}>
                                                {getIcon(notification.type)}
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <div className="flex justify-between items-start">
                                                    <p className={`text-sm font-medium ${!notification.read ? 'text-neutral-900' : 'text-neutral-600'}`}>
                                                        {notification.title}
                                                    </p>
                                                    {!notification.read && <span className="h-2 w-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />}
                                                </div>
                                                <p className="text-xs text-neutral-500 leading-relaxed">
                                                    {notification.message}
                                                </p>
                                                <div className="flex justify-between items-center pt-1">
                                                    <span className="text-[10px] text-neutral-400">
                                                        {new Date(notification.date).toLocaleDateString()} às {new Date(notification.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                    {notification.actionUrl && (
                                                        <Link
                                                            href={notification.actionUrl}
                                                            onClick={() => {
                                                                markAsRead(notification.id);
                                                                setIsOpen(false);
                                                            }}
                                                            className="text-[10px] font-bold text-blue-600 hover:underline"
                                                        >
                                                            Ver Detalhes
                                                        </Link>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
