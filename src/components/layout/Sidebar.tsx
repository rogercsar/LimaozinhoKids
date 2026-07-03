'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    DollarSign,
    Users,
    LogOut,
    Contact2,
    Truck,
    FileBarChart,
    Briefcase,
    Settings as SettingsIcon,
    User,
    Store,
    MessageCircle,
    Megaphone
} from 'lucide-react';

const navItems = [
    { id: 'dashboard', href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', href: '/dashboard/inventory', label: 'Estoque', icon: Package },
    { id: 'catalogs', href: '/dashboard/catalogs', label: 'Catálogos', icon: Store },
    { id: 'pos', href: '/dashboard/pos', label: 'PDV', icon: ShoppingCart },
    { id: 'sales', href: '/dashboard/sales', label: 'Vendas', icon: DollarSign },
    { id: 'finance', href: '/dashboard/finance', label: 'Financeiro', icon: FileBarChart },
    { id: 'customers', href: '/dashboard/customers', label: 'Clientes', icon: Contact2 },
    { id: 'broadcasts', href: '/dashboard/broadcasts', label: 'Transmissões', icon: Megaphone },
    { id: 'chat', href: '/dashboard/chat', label: 'WhatsApp Chat', icon: MessageCircle },
    { id: 'suppliers', href: '/dashboard/suppliers', label: 'Fornecedores', icon: Truck },
    { id: 'delivery', href: '/dashboard/delivery', label: 'Delivery', icon: Truck },
    { id: 'malinha', href: '/dashboard/malinha', label: 'Malinha', icon: Briefcase },
    { id: 'reports', href: '/dashboard/reports', label: 'Relatórios', icon: FileBarChart },
    { id: 'team', href: '/dashboard/users', label: 'Equipe', icon: Users },
    { id: 'profile', href: '/dashboard/profile', label: 'Meu Perfil', icon: User },
    { id: 'settings', href: '/dashboard/settings', label: 'Configurações', icon: SettingsIcon },
];

export function Sidebar({ className }: { className?: string }) {
    const pathname = usePathname();
    const { signOut, hasPermission, isLoading } = useAuth();

    // Map Sidebar items to permission modules
    const isVisible = (itemId: string) => {
        switch (itemId) {
            case 'dashboard': return true; // Always visible
            case 'profile': return true;   // Always visible
            case 'inventory': return hasPermission('products', 'can_view');
            case 'catalogs': return hasPermission('products', 'can_view');
            case 'pos': return hasPermission('sales', 'can_view');
            case 'sales': return hasPermission('sales', 'can_view');
            case 'finance': return hasPermission('finance', 'can_view');
            case 'customers': return hasPermission('customers', 'can_view');
            case 'broadcasts': return hasPermission('customers', 'can_view');
            case 'suppliers': return hasPermission('suppliers', 'can_view');
            case 'delivery': return hasPermission('sales', 'can_view');
            case 'malinha': return hasPermission('sales', 'can_view');
            case 'reports': return hasPermission('finance', 'can_view');
            case 'team': return hasPermission('users', 'can_view');
            case 'settings': return hasPermission('settings', 'can_view');
            case 'chat': return hasPermission('settings', 'can_view');
            default: return false;
        }
    };

    return (
        <aside className={cn("flex flex-col bg-white border-r border-neutral-200 h-full", className)}>
            <div className="p-6">
                <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Renda Café</h1>
            </div>

            <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                {!isLoading && navItems.filter(item => isVisible(item.id)).map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors",
                                isActive
                                    ? "bg-neutral-900 text-white"
                                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                            )}
                        >
                            <Icon size={20} />
                            {item.label}
                        </Link>
                    );
                })}
                {isLoading && <div className="p-4 text-xs text-neutral-400">Carregando menu...</div>}
            </nav>

            <div className="p-4 border-t border-neutral-200">
                <button
                    onClick={signOut}
                    className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-red-600 rounded-md hover:bg-red-50 transition-colors"
                >
                    <LogOut size={20} />
                    Sair
                </button>
            </div>
        </aside>
    );
}
