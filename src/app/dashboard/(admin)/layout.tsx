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
import { FeedbackProvider } from '@/components/ui/FeedbackModal';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, profile: authProfile, isLoading } = useAuth();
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

                    // Redirect to password change page if flag is true and not already there
                    if (data.must_change_password && window.location.pathname !== '/dashboard/force-password-change') {
                        router.push('/dashboard/force-password-change');
                    }
                }
            };
            fetchProfile();
        }
    }, [user, isLoading, router]);

    useEffect(() => {
        if (authProfile) {
            setProfile(prev => ({
                name: authProfile.full_name || prev.name,
                avatar: authProfile.avatar_url || prev.avatar
            }));
        }
    }, [authProfile]);

    const avatarUrl = authProfile?.avatar_url || profile.avatar;
    const displayName = authProfile?.full_name || profile.name || user?.email || 'Usuário';

    if (isLoading) {
        return (
            <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900"></div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div className="min-h-screen bg-neutral-50 flex flex-col md:flex-row">
            <DeliveryProvider>
                <FinanceProvider>
                    <NotificationProvider>
                        <FeedbackProvider>
                            {/* Desktop Sidebar */}
                            <Sidebar className="hidden md:flex" />

                            {/* Mobile Header */}
                            <MobileHeader onMenuClick={() => setIsMobileMenuOpen(true)} />

                            {/* Mobile Drawer Menu */}
                            {isMobileMenuOpen && (
                                <div className="md:hidden fixed inset-0 z-50 flex">
                                    {/* Overlay */}
                                    <div 
                                        className="fixed inset-0 bg-black/50 transition-opacity" 
                                        onClick={() => setIsMobileMenuOpen(false)} 
                                    />
                                    {/* Drawer */}
                                    <div className="relative flex-1 max-w-xs w-full bg-white flex flex-col z-10">
                                        <div className="p-4 flex justify-between items-center border-b border-neutral-100">
                                            <span className="font-bold text-neutral-900">Menu</span>
                                            <button 
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="p-2 text-neutral-500 hover:text-neutral-900"
                                            >
                                                <X size={20} />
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
                                        Bem-vindo(a), <span className="font-bold text-neutral-900">{displayName}</span>
                                    </div>
                                    <NotificationCenter />
                                    <Link href="/dashboard/profile" className="h-8 w-8 bg-neutral-900 rounded-full flex items-center justify-center text-white font-bold text-sm hover:ring-2 hover:ring-neutral-300 hover:ring-offset-2 transition-all cursor-pointer overflow-hidden" title="Meu Perfil">
                                        {avatarUrl ? (
                                            <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
                                        ) : (
                                            (displayName[0] || 'A').toUpperCase()
                                        )}
                                    </Link>
                                </div>

                                <div className="pt-24 md:pt-8 p-4 md:p-8 overflow-x-hidden">
                                    {children}
                                </div>
                            </main>
                        </FeedbackProvider>
                    </NotificationProvider>
                </FinanceProvider>
            </DeliveryProvider>
        </div>
    );
}
