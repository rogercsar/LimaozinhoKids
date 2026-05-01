'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { cn } from '@/lib/utils';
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
    Store
} from 'lucide-react';

const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/inventory', label: 'Estoque', icon: Package },
    { href: '/dashboard/catalogs', label: 'Catálogos', icon: Store },
    { href: '/dashboard/pos', label: 'PDV', icon: ShoppingCart },
    { href: '/dashboard/sales', label: 'Vendas', icon: DollarSign },
    { href: '/dashboard/finance', label: 'Financeiro', icon: FileBarChart },
    { href: '/dashboard/customers', label: 'Clientes', icon: Contact2 },
    { href: '/dashboard/suppliers', label: 'Fornecedores', icon: Truck },
    { href: '/dashboard/delivery', label: 'Delivery', icon: Truck },
    { href: '/dashboard/malinha', label: 'Malinha', icon: Briefcase },
    { href: '/dashboard/reports', label: 'Relatórios', icon: FileBarChart },
    { href: '/dashboard/users', label: 'Equipe', icon: Users },
    { href: '/dashboard/profile', label: 'Meu Perfil', icon: User },
    { href: '/dashboard/settings', label: 'Configurações', icon: SettingsIcon },
];

export function Sidebar({ className }: { className?: string }) {
    const pathname = usePathname();
    const { signOut } = useAuth();

    return (
        <aside className={cn("flex flex-col bg-white border-r border-neutral-200 h-full", className)}>
            <div className="p-6">
                <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Renda Café</h1>
            </div>

            <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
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
