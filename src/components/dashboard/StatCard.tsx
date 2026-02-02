import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
    title: string;
    value: string;
    icon: LucideIcon;
    trend?: string;
    trendUp?: boolean;
}

export function StatCard({ title, value, icon: Icon, trend, trendUp }: StatCardProps) {
    return (
        <div className="bg-white p-6 rounded-xl border border-neutral-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-neutral-500">{title}</h3>
                <div className="p-2 bg-neutral-100 rounded-lg">
                    <Icon className="w-5 h-5 text-neutral-700" />
                </div>
            </div>
            <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-neutral-900">{value}</span>
                {trend && (
                    <span className={cn("text-xs font-medium", trendUp ? "text-green-600" : "text-red-600")}>
                        {trend}
                    </span>
                )}
            </div>
        </div>
    );
}
