'use client';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function OverviewChart() {
    const [data, setData] = useState([
        { name: 'Seg', total: 0 },
        { name: 'Ter', total: 0 },
        { name: 'Qua', total: 0 },
        { name: 'Qui', total: 0 },
        { name: 'Sex', total: 0 },
        { name: 'Sab', total: 0 },
        { name: 'Dom', total: 0 },
    ]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWeeklySales = async () => {
            try {
                // Get date from 7 days ago
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                sevenDaysAgo.setHours(0, 0, 0, 0);

                const { data: salesData, error } = await supabase
                    .from('sales')
                    .select('total_amount, created_at')
                    .gte('created_at', sevenDaysAgo.toISOString());

                if (error) throw error;

                const dayMap: { [key: string]: number } = {
                    'seg': 0, 'ter': 1, 'qua': 2, 'qui': 3, 'sex': 4, 'sab': 5, 'dom': 6
                };
                
                const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
                const ptDaysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];

                // Initialize empty week starting from 7 days ago until today
                const weeklyData: any[] = [];
                for (let i = 6; i >= 0; i--) {

                    const date = new Date();
                    date.setDate(date.getDate() - i);
                    weeklyData.push({
                        name: ptDaysOfWeek[date.getDay()],
                        total: 0,
                        dateStr: date.toISOString().split('T')[0]
                    });
                }

                // Sum totals by date
                salesData?.forEach((sale: any) => {
                    const saleDateStr = new Date(sale.created_at).toISOString().split('T')[0];
                    const dayEntry = weeklyData.find((d: any) => d.dateStr === saleDateStr);
                    if (dayEntry) {

                        dayEntry.total += sale.total_amount;
                    }
                });

                setData(weeklyData);
            } catch (error) {
                console.error('Error fetching weekly sales:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchWeeklySales();
    }, []);

    return (
        <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis
                        dataKey="name"
                        stroke="#6B7280"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke="#6B7280"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `R$${value}`}
                    />
                    <Tooltip
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB' }}
                        formatter={(value: any) => [`R$ ${Number(value || 0).toFixed(2)}`, 'Vendas']}
                    />

                    <Bar dataKey="total" fill="#171717" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

