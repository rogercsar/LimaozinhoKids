'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface OverviewChartProps {
    selectedYear: number;
    selectedMonth: string; // '1' - '12' or 'all'
    selectedDay: string;   // '1' - '31' or 'all'
}

const MONTH_NAMES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export function OverviewChart({ selectedYear, selectedMonth, selectedDay }: OverviewChartProps) {
    const [chartData, setChartData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchChartSales = async () => {
            setLoading(true);
            try {
                let startDate: string;
                let endDate: string;

                if (selectedDay !== 'all') {
                    const d = parseInt(selectedDay, 10);
                    const today = new Date();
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

                const { data: salesData, error } = await supabase
                    .from('sales')
                    .select('total_amount, created_at')
                    .gte('created_at', startDate)
                    .lte('created_at', endDate);

                if (error) throw error;

                if (selectedDay !== 'all') {
                    // Agrupar por Horas do Dia (00h às 23h)
                    const hourlyTotals = Array.from({ length: 24 }, (_, i) => ({
                        name: `${i.toString().padStart(2, '0')}h`,
                        total: 0
                    }));

                    salesData?.forEach((sale: any) => {
                        const d = new Date(sale.created_at);
                        const hour = d.getHours();
                        if (hour >= 0 && hour < 24) {
                            hourlyTotals[hour].total += sale.total_amount || 0;
                        }
                    });

                    // Filtrar apenas horas relevantes (ex: das 06h às 22h se tiver poucos dados)
                    setChartData(hourlyTotals);
                } else if (selectedMonth === 'all') {
                    // Agrupar por Mês (Jan - Dez)
                    const monthlyTotals = Array.from({ length: 12 }, (_, i) => ({
                        name: MONTH_NAMES[i],
                        total: 0
                    }));

                    salesData?.forEach((sale: any) => {
                        const d = new Date(sale.created_at);
                        const month = d.getUTCMonth();
                        if (month >= 0 && month < 12) {
                            monthlyTotals[month].total += sale.total_amount || 0;
                        }
                    });

                    setChartData(monthlyTotals);
                } else {
                    // Agrupar por Dia do Mês
                    const mIdx = parseInt(selectedMonth, 10) - 1;
                    const daysInMonth = new Date(selectedYear, mIdx + 1, 0).getDate();
                    const dailyTotals = Array.from({ length: daysInMonth }, (_, i) => ({
                        name: `${i + 1}`,
                        total: 0
                    }));

                    salesData?.forEach((sale: any) => {
                        const d = new Date(sale.created_at);
                        const day = d.getUTCDate();
                        if (day >= 1 && day <= daysInMonth) {
                            dailyTotals[day - 1].total += sale.total_amount || 0;
                        }
                    });

                    setChartData(dailyTotals);
                }
            } catch (error) {
                console.error('Erro ao carregar dados do gráfico:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchChartSales();
    }, [selectedYear, selectedMonth, selectedDay]);

    return (
        <div className="h-[350px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={350} minWidth={0}>
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis
                        dataKey="name"
                        stroke="#6B7280"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#6B7280"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `R$${value}`}
                    />
                    <Tooltip
                        cursor={{ fill: 'rgba(0, 0, 0, 0.04)' }}
                        contentStyle={{ borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                        formatter={(value: any) => [`R$ ${Number(value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Vendas']}
                    />
                    <Bar dataKey="total" fill="#171717" radius={[4, 4, 0, 0]} maxBarSize={45} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
