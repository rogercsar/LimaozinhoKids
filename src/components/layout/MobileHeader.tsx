'use client';
import { Menu } from 'lucide-react';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';

interface MobileHeaderProps {
    onMenuClick: () => void;
}

export function MobileHeader({ onMenuClick }: MobileHeaderProps) {
    return (
        <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-4 z-40 md:hidden">
            <div className="flex items-center gap-2">
                <img src="/logo.png" alt="Limãozinho Kids" className="w-8 h-8 object-contain rounded-lg" />
                <span className="font-black text-base text-neutral-900">Limãozinho Kids</span>
            </div>
            <div className="flex items-center gap-1">
                <NotificationCenter />
                <button
                    onClick={onMenuClick}
                    className="p-2 text-neutral-600 hover:bg-neutral-100 rounded-md"
                >
                    <Menu size={24} />
                </button>
            </div>
        </header>
    );
}
