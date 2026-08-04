'use client';
import { MessageCircle } from 'lucide-react';
import Link from 'next/link';

interface WhatsAppActionMenuProps {
    phone: string;
    name?: string;
    variant?: 'icon' | 'button';
    className?: string;
}

export function WhatsAppActionMenu({ phone, name, variant = 'icon', className = '' }: WhatsAppActionMenuProps) {
    const cleanNumber = phone.replace(/\D/g, '');
    const chatUrl = `/dashboard/chat?number=${cleanNumber}${name ? `&name=${encodeURIComponent(name)}` : ''}`;

    if (variant === 'button') {
        return (
            <Link
                href={chatUrl}
                className={`flex items-center justify-center gap-1.5 py-2 bg-green-100 text-green-700 rounded-lg text-xs font-bold hover:bg-green-200 transition-colors w-full ${className}`}
                title="Abrir no Chat Interno da Plataforma"
            >
                <MessageCircle size={14} /> WhatsApp
            </Link>
        );
    }

    return (
        <Link
            href={chatUrl}
            className={`p-1.5 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors inline-flex items-center justify-center ${className}`}
            title="Abrir no Chat Interno da Plataforma"
        >
            <MessageCircle size={14} />
        </Link>
    );
}
