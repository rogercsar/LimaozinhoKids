import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check if variables are missing OR if it's the specific placeholder
const isPlaceholder = !supabaseUrl || !supabaseKey || supabaseUrl === 'https://placeholder-url.supabase.co';

export const supabase = isPlaceholder
    ? {
        from: () => ({
            select: () => ({
                order: () => Promise.resolve({ data: null, error: { message: 'Using mock data' } }),
                gt: () => Promise.resolve({ data: null, error: { message: 'Using mock data' } }),
                eq: () => ({
                    single: () => Promise.resolve({ data: null, error: { message: 'Using mock data' } }),
                }),
                single: () => Promise.resolve({ data: null, error: { message: 'Using mock data' } }),
                then: (resolve: any) => resolve({ data: null, error: { message: 'Using mock data' } }),
            }),
            insert: () => Promise.resolve({ data: null, error: null }),
            update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
            delete: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
        }),
        auth: {
            onAuthStateChange: (callback: any) => {
                // Determine initial session (null for mock unless we needed persistence, but for now null is fine to stop loading)
                callback('INITIAL_SESSION', null);
                return { data: { subscription: { unsubscribe: () => { } } } };
            },
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            getUser: () => Promise.resolve({ data: { user: null }, error: null }),
            signOut: () => Promise.resolve({ error: null }),
        },
    } as any
    : createClient(supabaseUrl!, supabaseKey!);
