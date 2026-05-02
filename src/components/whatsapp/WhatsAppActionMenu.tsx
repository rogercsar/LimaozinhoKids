'use client';
import { useState, useRef, useEffect } from 'react';
import { MessageCircle, ExternalLink, MessageSquare, ChevronDown } from 'lucide-react';
import Link from 'next/link';

interface WhatsAppActionMenuProps {
    phone: string;
    name?: string;
    variant?: 'icon' | 'button';
    className?: string;
}

export function WhatsAppActionMenu({ phone, name, variant = 'icon', className = '' }: WhatsAppActionMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const cleanNumber = phone.replace(/\D/g, '');
    const chatUrl = `/dashboard/chat?number=${cleanNumber}${name ? `&name=${encodeURIComponent(name)}` : ''}`;
    const webUrl = `https://wa.me/55${cleanNumber}`;

    // Fecha o menu ao clicar fora
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [menuRef]);


    if (variant === 'button') {
        return (
            <div className="relative inline-block text-left w-full" ref={menuRef}>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className={`flex items-center justify-center gap-1.5 py-2 bg-green-100 text-green-700 rounded-lg text-xs font-bold hover:bg-green-200 transition-colors w-full ${className}`}
                >
                    <MessageCircle size={14} /> WhatsApp <ChevronDown size={12} />
                </button>

                {isOpen && (
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-40 rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 z-[100] overflow-hidden border border-neutral-100">
                        <div className="py-1">
                            <Link 
                                href={chatUrl}
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-50 transition-colors"
                            >
                                <MessageSquare size={14} className="text-neutral-400" /> Chat Interno
                            </Link>
                            <a
                                href={webUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => setIsOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 text-xs text-neutral-700 hover:bg-neutral-50 transition-colors"
                            >
                                <ExternalLink size={14} className="text-neutral-400" /> WhatsApp Web
                            </a>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="relative inline-block text-left" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`p-1.5 bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors ${className}`}
                title="Opções de WhatsApp"
            >
                <MessageCircle size={14} />
            </button>

            {isOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 w-32 rounded-lg bg-white shadow-xl ring-1 ring-black ring-opacity-5 z-[100] overflow-hidden border border-neutral-100 animate-in fade-in slide-in-from-bottom-1 duration-150">
                    <div className="py-0.5">
                        <Link 
                            href={chatUrl}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2 px-2 py-1.5 text-[10px] font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                            <MessageSquare size={12} className="text-neutral-400" /> Chat Interno
                        </Link>
                        <a
                            href={webUrl}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-2 px-2 py-1.5 text-[10px] font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
                        >
                            <ExternalLink size={12} className="text-neutral-400" /> Web
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}
