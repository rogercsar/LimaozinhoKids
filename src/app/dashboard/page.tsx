'use client';
import { StatCard } from '@/components/dashboard/StatCard';
import { OverviewChart } from '@/components/dashboard/OverviewChart';
import { DollarSign, ShoppingBag, Package, Users } from 'lucide-react';

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-bold tracking-tight text-neutral-900">Dashboard</h2>
                <p className="text-neutral-500">Visão geral da sua loja hoje.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Vendas Totais"
                    value="R$ 12.450"
                    icon={DollarSign}
                    trend="+12%"
                    trendUp={true}
                />
                <StatCard
                    title="Pedidos"
                    value="45"
                    icon={ShoppingBag}
                    trend="+5%"
                    trendUp={true}
                />
                <StatCard
                    title="Produtos (Baixo Estoque)"
                    value="12"
                    icon={Package}
                    trend="Atenção"
                    trendUp={false}
                />
                <StatCard
                    title="Novos Clientes"
                    value="8"
                    icon={Users}
                    trend="+2"
                    trendUp={true}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <div className="col-span-4 bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Vendas da Semana</h3>
                    <OverviewChart />
                </div>
                <div className="col-span-3 bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
                    <h3 className="text-lg font-bold mb-4">Últimas Vendas</h3>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                            <div>
                                <p className="text-sm font-medium">Maria Silva</p>
                                <p className="text-xs text-neutral-500">vestido-verao-m</p>
                            </div>
                            <div className="text-sm font-bold">R$ 149,90</div>
                        </div>
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                            <div>
                                <p className="text-sm font-medium">João Pedro</p>
                                <p className="text-xs text-neutral-500">camisa-polo-g</p>
                            </div>
                            <div className="text-sm font-bold">R$ 89,90</div>
                        </div>
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                            <div>
                                <p className="text-sm font-medium">Ana Clara</p>
                                <p className="text-xs text-neutral-500">saia-midi-p</p>
                            </div>
                            <div className="text-sm font-bold">R$ 129,90</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
