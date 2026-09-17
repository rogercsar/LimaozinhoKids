import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check if variables are missing OR if it's the specific placeholder
const isPlaceholder = !supabaseUrl || !supabaseKey || supabaseUrl === 'https://placeholder-url.supabase.co';

function createChainableMock() {
    let isSingle = false;

    const proxy: any = new Proxy(() => proxy, {
        get(_target, prop) {
            if (prop === 'then') {
                const result = isSingle
                    ? { data: null, error: null, count: 0 }
                    : { data: [], error: null, count: 0 };
                return (onFulfilled?: any, onRejected?: any) =>
                    Promise.resolve(result).then(onFulfilled, onRejected);
            }
            if (prop === 'catch') {
                return (onRejected?: any) =>
                    Promise.resolve({ data: null, error: null }).catch(onRejected);
            }
            if (prop === 'finally') {
                return (onFinally?: any) =>
                    Promise.resolve({ data: null, error: null }).finally(onFinally);
            }
            if (prop === 'single' || prop === 'maybeSingle') {
                isSingle = true;
                return () => proxy;
            }
            return (..._args: any[]) => proxy;
        },
        apply() {
            return proxy;
        }
    });

    return proxy;
}

export const supabase = isPlaceholder
    ? {
        from: () => createChainableMock(),
        storage: {
            from: () => ({
                upload: () => Promise.resolve({ data: { path: '' }, error: null }),
                download: () => Promise.resolve({ data: new Blob(), error: null }),
                remove: () => Promise.resolve({ data: null, error: null }),
                getPublicUrl: () => ({ data: { publicUrl: '' } }),
                list: () => Promise.resolve({ data: [], error: null }),
            }),
        },
        channel: () => ({
            on: () => ({
                subscribe: () => ({ unsubscribe: () => { } }),
            }),
            subscribe: () => ({ unsubscribe: () => { } }),
        }),
        removeChannel: () => Promise.resolve({}),
        auth: {
            onAuthStateChange: (callback: any) => {
                // Determine initial session (null for mock unless we needed persistence, but for now null is fine to stop loading)
                callback('INITIAL_SESSION', null);
                return { data: { subscription: { unsubscribe: () => { } } } };
            },
            getSession: () => Promise.resolve({ data: { session: null }, error: null }),
            getUser: () => Promise.resolve({ data: { user: null }, error: null }),
            signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: { message: 'Configuração do Supabase ausente. Defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no seu arquivo .env.local' } }),
            signUp: () => Promise.resolve({ data: { user: null, session: null }, error: { message: 'Configuração do Supabase ausente.' } }),
            signOut: () => Promise.resolve({ error: null }),
            resetPasswordForEmail: () => Promise.resolve({ data: null, error: null }),
            updateUser: () => Promise.resolve({ data: { user: null }, error: null }),
        },
    } as any
    : createClient(supabaseUrl!, supabaseKey!);

