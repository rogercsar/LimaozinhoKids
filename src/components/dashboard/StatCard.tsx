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
        <div className="bg-white p-4 md:p-6 rounded-xl border border-neutral-200 shadow-sm min-w-0">
            <div className="flex items-center justify-between mb-2 md:mb-4">
                <h3 className="text-xs md:text-sm font-medium text-neutral-500 truncate pr-2">{title}</h3>
                <div className="p-1.5 md:p-2 bg-neutral-100 rounded-lg shrink-0">
                    <Icon className="w-4 h-4 md:w-5 md:h-5 text-neutral-700" />
                </div>
            </div>
            <div className="flex flex-wrap items-baseline gap-1 md:gap-2">
                <span className="text-lg md:text-2xl font-bold text-neutral-900 truncate max-w-full">{value}</span>
                {trend && (
                    <span className={cn("text-[10px] md:text-xs font-medium whitespace-nowrap", trendUp ? "text-green-600" : "text-red-600")}>
                        {trend}
                    </span>
                )}
            </div>
        </div>
    );
}
