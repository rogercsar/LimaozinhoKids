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
    MessageCircle
} from 'lucide-react';

const navItems = [
    { id: 'dashboard', href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', href: '/dashboard/inventory', label: 'Estoque', icon: Package },
    { id: 'catalogs', href: '/dashboard/catalogs', label: 'Catálogos', icon: Store },
    { id: 'pos', href: '/dashboard/pos', label: 'PDV', icon: ShoppingCart },
    { id: 'sales', href: '/dashboard/sales', label: 'Vendas', icon: DollarSign },
    { id: 'finance', href: '/dashboard/finance', label: 'Financeiro', icon: FileBarChart },
    { id: 'customers', href: '/dashboard/customers', label: 'Clientes', icon: Contact2 },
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
    const { user, signOut } = useAuth();
    const [permissions, setPermissions] = useState<string[]>(['profile', 'dashboard']); // Mínimo garantido
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchPermissions();
        }
    }, [user]);

    async function fetchPermissions() {
        setLoading(true);
        try {
            // 1. Pegar o cargo do usuário
            const { data: profile, error: profileErr } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user?.id)
                .single();
            
            if (profileErr) throw profileErr;
            
            const role = profile?.role?.toLowerCase().trim() || 'employee';

            // Se for admin, libera tudo
            if (role === 'admin' || role === 'administrador') {
                setPermissions(navItems.map(item => item.id));
                setLoading(false);
                return;
            }

            // 2. Pegar permissões do banco para esse cargo
            // Usamos .select('*') para evitar problemas de 406 com colunas específicas
            const { data: perms, error: permsErr } = await supabase
                .from('access_permissions')
                .select('*')
                .eq('role', role);
            
            if (permsErr) throw permsErr;
            
            if (perms && perms.length > 0) {
                const modules = perms[0].modules || [];
                setPermissions([...modules, 'profile', 'dashboard', 'catalogs']);
            } else {
                // Fallback se não encontrar registro no banco
                const defaultModules = role === 'manager' 
                    ? ['pos', 'inventory', 'reports', 'customers', 'suppliers', 'finance']
                    : ['pos', 'customers'];
                setPermissions([...defaultModules, 'profile', 'dashboard', 'catalogs']);
            }
        } catch (error) {
            console.error('Erro ao carregar permissões, usando padrão:', error);
            // Fallback total em caso de erro de rede
            setPermissions(['profile', 'dashboard', 'pos', 'customers', 'catalogs', 'chat']);
        } finally {
            setLoading(false);
        }
    }

    return (
        <aside className={cn("flex flex-col bg-white border-r border-neutral-200 h-full", className)}>
            <div className="p-6">
                <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Renda Café</h1>
            </div>

            <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                {!loading && navItems.filter(item => permissions.includes(item.id)).map((item) => {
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
                {loading && <div className="p-4 text-xs text-neutral-400">Carregando menu...</div>}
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
