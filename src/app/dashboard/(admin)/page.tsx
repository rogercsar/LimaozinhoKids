'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { StatCard } from '@/components/dashboard/StatCard';
import { OverviewChart } from '@/components/dashboard/OverviewChart';
import { DollarSign, ShoppingBag, Package, Users, Calendar, Filter, Receipt } from 'lucide-react';

const MONTHS = [
    { value: '1', label: 'Janeiro' },
    { value: '2', label: 'Fevereiro' },
    { value: '3', label: 'Março' },
    { value: '4', label: 'Abril' },
    { value: '5', label: 'Maio' },
    { value: '6', label: 'Junho' },
    { value: '7', label: 'Julho' },
    { value: '8', label: 'Agosto' },
    { value: '9', label: 'Setembro' },
    { value: '10', label: 'Outubro' },
    { value: '11', label: 'Novembro' },
    { value: '12', label: 'Dezembro' }
];

export default function DashboardPage() {
    const today = new Date();
    const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());
    const [selectedMonth, setSelectedMonth] = useState<string>((today.getMonth() + 1).toString()); // Mês atual padrão
    const [selectedDay, setSelectedDay] = useState<string>('all'); // 'all' ou '1'-'31'

    const [metrics, setMetrics] = useState({
        totalSales: 0,
        orderCount: 0,
        ticketMedio: 0,
        lowStockCount: 0,
        newCustomersCount: 0,
        recentSales: [] as any[]
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMetrics();

        // Realtime Subscription for Sales
        const salesSubscription = supabase
            .channel('dashboard-sales-sync')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'sales' }, (payload: any) => {
                console.log('Dashboard: Nova venda detectada', payload);
                fetchMetrics();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(salesSubscription);
        };
    }, [selectedYear, selectedMonth, selectedDay]);

    const fetchMetrics = async () => {
        setLoading(true);
        try {
            // Data boundaries for selected day/month/year
            let startDate: string;
            let endDate: string;

            if (selectedDay !== 'all') {
                const d = parseInt(selectedDay, 10);
                const m = selectedMonth === 'all' ? (today.getMonth() + 1) : parseInt(selectedMonth, 10);
                const mIdx = m - 1;
                startDate = new Date(Date.UTC(selectedYear, mIdx, d, 0, 0, 0)).toISOString();
                endDate = new Date(Date.UTC(selectedYear, mIdx, d, 23, 59, 59)).toISOString();
            } else if (selectedMonth === 'all') {
                startDate = new Date(Date.UTC(selectedYear, 0, 1, 0, 0, 0)).toISOString();
                endDate = new Date(Date.UTC(selectedYear, 11, 31, 23, 59, 59)).toISOString();
            } else {
                const mIdx = parseInt(selectedMonth, 10) - 1;
                startDate = new Date(Date.UTC(selectedYear, mIdx, 1, 0, 0, 0)).toISOString();
                const lastDay = new Date(selectedYear, mIdx + 1, 0).getDate();
                endDate = new Date(Date.UTC(selectedYear, mIdx, lastDay, 23, 59, 59)).toISOString();
            }

            // Fetch Sales in date range
            const { data: salesData } = await supabase
                .from('sales')
                .select('total_amount, created_at, customers(name)')
                .gte('created_at', startDate)
                .lte('created_at', endDate);

            const total = salesData?.reduce((acc: number, s: any) => acc + (s.total_amount || 0), 0) || 0;
            const count = salesData?.length || 0;
            const ticket = count > 0 ? total / count : 0;

            const recent = salesData
                ? [...salesData].sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5)
                : [];

            // Low Stock
            const { count: lowStock } = await supabase
                .from('products')
                .select('*', { count: 'exact', head: true })
                .lte('stock_quantity', 0);

            // Customers Count
            const { count: customersCount } = await supabase
                .from('customers')
                .select('*', { count: 'exact', head: true });

            setMetrics({
                totalSales: total,
                orderCount: count,
                ticketMedio: ticket,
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

    // Atalhos Rápidos de Filtro
    const handleSetToday = () => {
        setSelectedYear(today.getFullYear());
        setSelectedMonth((today.getMonth() + 1).toString());
        setSelectedDay(today.getDate().toString());
    };

    const handleSetYesterday = () => {
        const yest = new Date();
        yest.setDate(yest.getDate() - 1);
        setSelectedYear(yest.getFullYear());
        setSelectedMonth((yest.getMonth() + 1).toString());
        setSelectedDay(yest.getDate().toString());
    };

    const handleSetCurrentMonth = () => {
        setSelectedYear(today.getFullYear());
        setSelectedMonth((today.getMonth() + 1).toString());
        setSelectedDay('all');
    };

    const handleSetPreviousMonth = () => {
        let y = today.getFullYear();
        let m = today.getMonth(); // 0-based for prev month
        if (m === 0) {
            m = 12;
            y -= 1;
        }
        setSelectedYear(y);
        setSelectedMonth(m.toString());
        setSelectedDay('all');
    };

    const handleSetEntireYear = () => {
        setSelectedYear(today.getFullYear());
        setSelectedMonth('all');
        setSelectedDay('all');
    };

    // Rótulo amigável do filtro ativo
    const getPeriodLabel = () => {
        const monthLabel = MONTHS.find(m => m.value === selectedMonth)?.label || '';

        if (selectedDay !== 'all') {
            return `Dia ${selectedDay} de ${monthLabel || (today.getMonth() + 1)} de ${selectedYear}`;
        }
        if (selectedMonth !== 'all') {
            return `${monthLabel} de ${selectedYear}`;
        }
        return `Ano de ${selectedYear}`;
    };

    const selectedPeriodLabel = getPeriodLabel();

    return (
        <div className="space-y-8">
            {/* Header com Seletor de Dia, Mês e Ano */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-neutral-900 flex items-center gap-2">
                        Dashboard
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                        Exibindo métricas de <span className="font-bold text-neutral-800">{selectedPeriodLabel}</span>
                    </p>
                </div>

                {/* Filtros por Dia, Mês e Ano */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* Atalhos Rápidos */}
                    <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-xl text-xs font-bold overflow-x-auto">
                        <button
                            onClick={handleSetToday}
                            className={`px-2.5 py-1.5 rounded-lg transition-all ${
                                selectedDay === today.getDate().toString() && selectedMonth === (today.getMonth() + 1).toString() && selectedYear === today.getFullYear()
                                    ? 'bg-white text-neutral-900 shadow-xs'
                                    : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                        >
                            Hoje
                        </button>
                        <button
                            onClick={handleSetYesterday}
                            className={`px-2.5 py-1.5 rounded-lg transition-all text-neutral-600 hover:text-neutral-900`}
                        >
                            Ontem
                        </button>
                        <button
                            onClick={handleSetCurrentMonth}
                            className={`px-2.5 py-1.5 rounded-lg transition-all ${
                                selectedDay === 'all' && selectedMonth === (today.getMonth() + 1).toString() && selectedYear === today.getFullYear()
                                    ? 'bg-white text-neutral-900 shadow-xs'
                                    : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                        >
                            Este Mês
                        </button>
                        <button
                            onClick={handleSetPreviousMonth}
                            className={`px-2.5 py-1.5 rounded-lg transition-all text-neutral-600 hover:text-neutral-900`}
                        >
                            Mês Passado
                        </button>
                        <button
                            onClick={handleSetEntireYear}
                            className={`px-2.5 py-1.5 rounded-lg transition-all ${
                                selectedDay === 'all' && selectedMonth === 'all' && selectedYear === today.getFullYear()
                                    ? 'bg-white text-neutral-900 shadow-xs'
                                    : 'text-neutral-600 hover:text-neutral-900'
                            }`}
                        >
                            Este Ano
                        </button>
                    </div>

                    {/* Select Dia */}
                    <select
                        value={selectedDay}
                        onChange={(e) => setSelectedDay(e.target.value)}
                        className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-800 outline-none focus:ring-2 focus:ring-neutral-900 cursor-pointer"
                    >
                        <option value="all">📅 Todos os Dias</option>
                        {Array.from({ length: 31 }, (_, i) => (i + 1).toString()).map(d => (
                            <option key={d} value={d}>
                                Dia {d}
                            </option>
                        ))}
                    </select>

                    {/* Select Mês */}
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-800 outline-none focus:ring-2 focus:ring-neutral-900 cursor-pointer"
                    >
                        <option value="all">🗓️ Todos os Meses</option>
                        {MONTHS.map(m => (
                            <option key={m.value} value={m.value}>
                                {m.label}
                            </option>
                        ))}
                    </select>

                    {/* Select Ano */}
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                        className="px-3 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold text-neutral-800 outline-none focus:ring-2 focus:ring-neutral-900 cursor-pointer"
                    >
                        {[2024, 2025, 2026, 2027].map(y => (
                            <option key={y} value={y}>
                                {y}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Cards de Estatística */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Vendas no Período"
                    value={`R$ ${metrics.totalSales.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    icon={DollarSign}
                    trend={selectedPeriodLabel}
                    trendUp={true}
                />
                <StatCard
                    title="Pedidos Efetuados"
                    value={metrics.orderCount.toString()}
                    icon={ShoppingBag}
                    trend={`${metrics.orderCount} pedido(s)`}
                    trendUp={true}
                />
                <StatCard
                    title="Ticket Médio"
                    value={`R$ ${metrics.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                    icon={Receipt}
                    trend="Por pedido"
                    trendUp={true}
                />
                <StatCard
                    title="Estoque Zerado"
                    value={metrics.lowStockCount.toString()}
                    icon={Package}
                    trend="Atenção"
                    trendUp={false}
                />
            </div>

            {/* Gráfico de Desempenho e Últimas Vendas */}
            <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-base font-bold text-neutral-900">Desempenho de Vendas</h3>
                            <p className="text-xs text-neutral-500">
                                {selectedDay !== 'all' ? 'Vendas por hora no dia' : selectedMonth === 'all' ? 'Vendas mensais' : 'Vendas diárias no mês'} ({selectedPeriodLabel})
                            </p>
                        </div>
                    </div>
                    <OverviewChart selectedYear={selectedYear} selectedMonth={selectedMonth} selectedDay={selectedDay} />
                </div>

                <div className="lg:col-span-3 bg-white p-6 rounded-2xl border border-neutral-200 shadow-xs flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-bold text-neutral-900">Últimas Vendas</h3>
                        <span className="text-xs font-bold text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-full">
                            {selectedPeriodLabel}
                        </span>
                    </div>

                    <div className="space-y-3 flex-1 overflow-y-auto max-h-[340px]">
                        {loading ? (
                            <div className="text-xs text-neutral-400 text-center py-8">Carregando vendas...</div>
                        ) : metrics.recentSales.length > 0 ? (
                            metrics.recentSales.map((sale, i) => (
                                <div key={i} className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                                    <div>
                                        <p className="text-xs font-bold text-neutral-900">{sale.customers?.name || 'Venda Balcão'}</p>
                                        <p className="text-[11px] text-neutral-500">{new Date(sale.created_at).toLocaleDateString('pt-BR')} às {new Date(sale.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                                    </div>

                                    <div className="text-xs font-extrabold text-neutral-900">
                                        R$ {Number(sale.total_amount || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-xs text-neutral-400 text-center py-12">
                                Nenhuma venda registrada para {selectedPeriodLabel}.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
