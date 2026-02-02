'use client';
import { Menu } from 'lucide-react';

interface MobileHeaderProps {
    onMenuClick: () => void;
}

export function MobileHeader({ onMenuClick }: MobileHeaderProps) {
    return (
        <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-4 z-40 md:hidden">
            <div className="font-bold text-lg text-neutral-900">Renda Café</div>
            <button
                onClick={onMenuClick}
                className="p-2 text-neutral-600 hover:bg-neutral-100 rounded-md"
            >
                <Menu size={24} />
            </button>
        </header>
    );
}
