'use client';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import { StatCard } from '@/components/dashboard/StatCard';
import { OverviewChart } from '@/components/dashboard/OverviewChart';
import { DollarSign, ShoppingBag, Package, Users } from 'lucide-react';

export default function DashboardPage() {
    const [metrics, setMetrics] = useState({
        totalSales: 0,
        orderCount: 0,
        lowStockCount: 0,
        newCustomersCount: 0,
        recentSales: [] as any[]
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                // 1. Total Sales and Orders
                const { data: salesData } = await supabase
                    .from('sales')
                    .select('total_amount, created_at, customers(name)');

                
                const total = salesData?.reduce((acc: number, s: any) => acc + s.total_amount, 0) || 0;
                const count = salesData?.length || 0;
                const recent = salesData?.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5) || [];


                // 2. Low Stock
                const { count: lowStock } = await supabase
                    .from('products')
                    .select('*', { count: 'exact', head: true })
                    .eq('stock_quantity', 0);

                // 3. Customers
                const { count: customersCount } = await supabase
                    .from('customers')
                    .select('*', { count: 'exact', head: true });

                setMetrics({
                    totalSales: total,
                    orderCount: count,
                    lowStockCount: lowStock || 0,
                    newCustomersCount: customersCount || 0,
                    recentSales: recent
                });
            } catch (error) {
                console.error('Error fetching dashboard metrics:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchMetrics();

        // Realtime Subscription for Sales
        const salesSubscription = supabase
            .channel('dashboard-sales-sync')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'sales' }, (payload: any) => {
                console.log('Dashboard: New Sale Detected', payload);
                fetchMetrics();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(salesSubscription);
        };
    }, []);

    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-neutral-900">Dashboard</h2>
                <p className="text-neutral-500">Visão geral da sua loja hoje.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Vendas Totais"
                    value={`R$ ${metrics.totalSales.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
                    icon={DollarSign}
                    trend="Real"
                    trendUp={true}
                />
                <StatCard
                    title="Pedidos"
                    value={metrics.orderCount.toString()}
                    icon={ShoppingBag}
                    trend="Total"
                    trendUp={true}
                />
                <StatCard
                    title="Estoque Zerado"
                    value={metrics.lowStockCount.toString()}
                    icon={Package}
                    trend="Atenção"
                    trendUp={false}
                />
                <StatCard
                    title="Clientes"
                    value={metrics.newCustomersCount.toString()}
                    icon={Users}
                    trend="Base"
                    trendUp={true}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
                <div className="lg:col-span-4 bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Vendas da Semana</h3>
                    <OverviewChart />
                </div>
                <div className="lg:col-span-3 bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Últimas Vendas</h3>

                    <div className="space-y-4">
                        {metrics.recentSales.length > 0 ? (
                            metrics.recentSales.map((sale, i) => (
                                <div key={i} className="flex items-center justify-between border-b border-neutral-100 pb-2">
                                    <div>
                                        <p className="text-sm font-medium text-neutral-900">{sale.customers?.name || 'Venda Balcão'}</p>
                                        <p className="text-xs text-neutral-500">{new Date(sale.created_at).toLocaleDateString('pt-BR')}</p>
                                    </div>

                                    <div className="text-sm font-bold text-neutral-900">R$ {sale.total_amount.toFixed(2)}</div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-neutral-500 text-center py-4">Nenhuma venda registrada.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

