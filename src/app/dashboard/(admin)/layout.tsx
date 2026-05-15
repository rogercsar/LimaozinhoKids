'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { supabase } from '@/lib/supabase';
import { X } from 'lucide-react';


import { DeliveryProvider } from '@/components/providers/DeliveryProvider';
import { FinanceProvider } from '@/components/providers/FinanceProvider';
import { NotificationProvider } from '@/components/providers/NotificationProvider';
import { NotificationCenter } from '@/components/notifications/NotificationCenter';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [profile, setProfile] = useState<{name: string, avatar: string}>({ name: '', avatar: '' });

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/dashboard/login');
        }
        
        if (user) {
            const fetchProfile = async () => {
                const { data } = await supabase
                    .from('profiles')
                    .select('full_name, avatar_url, must_change_password')
                    .eq('id', user.id)
                    .single();
                
                if (data) {
                    setProfile({
                        name: data.full_name || '',
                        avatar: data.avatar_url || ''
                    });

                    // Force password change check
                    if (data.must_change_password && window.location.pathname !== '/dashboard/force-password-change') {
                        router.push('/dashboard/force-password-change');
                    }
                }
            };
            fetchProfile();
        }
    }, [user, isLoading, router]);




    // Only show full-page loader on initial load when there is no user session yet.
    // If we already have a user, we don't want to unmount the entire dashboard (and lose form states)
    // just because the AuthProvider is re-verifying the session or permissions in the background.
    if (isLoading && !user) {
        return (
            <div className="flex h-screen items-center justify-center bg-neutral-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="flex min-h-screen bg-neutral-50">
            <DeliveryProvider>
                <FinanceProvider>
                    <NotificationProvider>
                        {/* Desktop Sidebar */}
                        <Sidebar className="hidden md:flex w-64 fixed inset-y-0" />

                        {/* Mobile Header */}
                        <MobileHeader onMenuClick={() => setIsMobileMenuOpen(true)} />

                        {/* Mobile Menu Overlay */}
                        {isMobileMenuOpen && (
                            <div className="fixed inset-0 z-50 md:hidden flex">
                                <div className="fixed inset-0 bg-black/50" onClick={() => setIsMobileMenuOpen(false)} />
                                <div className="relative bg-white w-64 h-full shadow-xl flex flex-col">
                                    <div className="absolute top-4 right-4">
                                        <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-neutral-500">
                                            <X size={24} />
                                        </button>
                                    </div>
                                    <Sidebar className="border-none" />
                                </div>
                            </div>
                        )}

                        {/* Main Content */}
                        <main className="flex-1 md:ml-64 relative min-w-0">
                            {/* Desktop Header / Top Bar */}
                            <div className="hidden md:flex h-16 bg-white border-b border-neutral-200 items-center justify-end px-8 sticky top-0 z-10 gap-4">
                                <div className="text-sm text-neutral-500 mr-auto">
                                    Bem-vindo(a), <span className="font-bold text-neutral-900">{profile.name || user.email}</span>
                                </div>
                                <NotificationCenter />
                                <Link href="/dashboard/profile" className="h-8 w-8 bg-neutral-900 rounded-full flex items-center justify-center text-white font-bold text-sm hover:ring-2 hover:ring-neutral-300 hover:ring-offset-2 transition-all cursor-pointer overflow-hidden">
                                    {profile.avatar ? (
                                        <img src={profile.avatar} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        (profile.name?.[0] || user.email?.[0] || 'A').toUpperCase()
                                    )}
                                </Link>

                            </div>

                            <div className="pt-24 md:pt-8 p-4 md:p-8 overflow-x-hidden">
                                {children}
                            </div>
                        </main>
                    </NotificationProvider>
                </FinanceProvider>
            </DeliveryProvider>
        </div>
    );
}
