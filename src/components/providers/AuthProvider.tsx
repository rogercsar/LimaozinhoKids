'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session, AuthChangeEvent } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

interface AuthContextType {
    user: User | null;
    session: Session | null;
    profile: any | null;
    permissions: any[] | null;
    isLoading: boolean;
    signOut: () => Promise<void>;
    signInWithMock: () => void;
    hasPermission: (module: string, action: 'can_view' | 'can_create' | 'can_edit' | 'can_delete' | 'can_manage') => boolean;
    refreshProfile: () => Promise<void>;
    updateProfileLocally: (data: Partial<any>) => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    session: null,
    profile: null,
    permissions: null,
    isLoading: true,
    signOut: async () => { },
    signInWithMock: () => { },
    hasPermission: () => false,
    refreshProfile: async () => { },
    updateProfileLocally: () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<any | null>(null);
    const [permissions, setPermissions] = useState<any[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Initial check
        supabase.auth.getSession().then(({ data: { session } }: any) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (!session) {
                setIsLoading(false);
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event: AuthChangeEvent, session: Session | null) => {
                setSession(session);
                setUser(session?.user ?? null);
                if (!session?.user) {
                    setProfile(null);
                    setPermissions(null);
                    setIsLoading(false);
                }
            }
        );

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (user?.id) {
            fetchProfileAndPermissions(user.id);
        }
    }, [user?.id]);

    async function fetchProfileAndPermissions(userId: string) {
        try {
            if (!profile) setIsLoading(true);
            // Fetch profile - Using select('*') to be robust if migration hasn't run yet
            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();
            
            setProfile(profileData);

            if (profileData?.role_id) {
                // Fetch permissions for this role
                const { data: permsData } = await supabase
                    .from('permissions')
                    .select('*')
                    .eq('role_id', profileData.role_id);
                
                setPermissions(permsData || []);
            }
        } catch (error) {
            console.error('Erro ao carregar perfil/permissões:', error);
        } finally {
            setIsLoading(false);
        }
    }

    const hasPermission = (module: string, action: 'can_view' | 'can_create' | 'can_edit' | 'can_delete' | 'can_manage'): boolean => {
        // Admin bypass - Priority #1
        const role = profile?.role?.toLowerCase().trim();
        if (role === 'admin' || role === 'administrador') return true;

        // If not admin and permissions haven't loaded yet, deny access
        if (!permissions) return false;

        const perm = permissions.find(p => p.module_name === module);
        return perm ? !!perm[action] : false;
    };

    const signOut = async () => {
        await supabase.auth.signOut();
        setUser(null);
        setSession(null);
        setProfile(null);
        setPermissions(null);
        router.push('/');
    };

    const signInWithMock = () => {
        const mockUser = {
            id: 'mock-user-id',
            aud: 'authenticated',
            role: 'authenticated',
            email: 'admin@rendacafe.com',
            app_metadata: { provider: 'email' },
            user_metadata: {},
            created_at: new Date().toISOString(),
        } as User;

        setUser(mockUser);
        setSession({
            access_token: 'mock-token',
            token_type: 'bearer',
            expires_in: 3600,
            refresh_token: 'mock-refresh',
            user: mockUser,
        } as Session);
        
        // Mock data
        setProfile({ role: 'admin', full_name: 'Admin Mock' });
        setPermissions([]); // Admin bypass will handle it
        
        router.push('/dashboard');
    };

    const refreshProfile = async () => {
        if (user?.id) {
            await fetchProfileAndPermissions(user.id);
        }
    };

    const updateProfileLocally = (data: Partial<any>) => {
        setProfile((prev: any) => (prev ? { ...prev, ...data } : data));
    };

    return (
        <AuthContext.Provider value={{ 
            user, session, profile, permissions, isLoading, 
            signOut, signInWithMock, hasPermission,
            refreshProfile, updateProfileLocally
        }}>
            {children}
        </AuthContext.Provider>
    );
}
