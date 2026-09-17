-- ====================================================================
-- MIGRAÇÃO DEFINITIVA: TODAS AS TABELAS E COLUNAS RESTANTES NO SUPABASE
-- Execute este script no SQL Editor do Supabase:
-- https://supabase.com/dashboard/project/zzqgnzssgjfyvvoybrzr/sql/new
-- ====================================================================

-- 1. Extensões
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Atualiza public.profiles com colunas necessárias
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    cpf TEXT,
    role user_role DEFAULT 'employee',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role_id UUID;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS admission_date DATE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS commission_percentage NUMERIC(5,2) DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- 3. Tabela de Cargos (roles) e Permissões (permissions)
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.permissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE NOT NULL,
    module_name TEXT NOT NULL,
    can_view BOOLEAN DEFAULT false,
    can_create BOOLEAN DEFAULT false,
    can_edit BOOLEAN DEFAULT false,
    can_delete BOOLEAN DEFAULT false,
    can_manage BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(role_id, module_name)
);

-- Cargos Padrão
INSERT INTO public.roles (id, name, description) VALUES 
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Administrador', 'Acesso total ao sistema'),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Gerente', 'Acesso administrativo de gestão'),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Funcionário', 'Acesso operacional limitado')
ON CONFLICT (id) DO UPDATE SET name = excluded.name, description = excluded.description;

-- Permissões Padrão
INSERT INTO public.permissions (role_id, module_name, can_view, can_create, can_edit, can_delete, can_manage)
VALUES 
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'products', true, true, true, true, true),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'sales', true, true, true, true, true),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'finance', true, true, true, true, true),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'customers', true, true, true, true, true),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'suppliers', true, true, true, true, true),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'users', true, true, true, true, true),
    ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'settings', true, true, true, true, true)
ON CONFLICT (role_id, module_name) DO NOTHING;

-- 4. Tabela de Malinhas / Eventos e Orçamentos (events_quotes)
CREATE TABLE IF NOT EXISTS public.events_quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT NOT NULL DEFAULT 'event', -- 'event' | 'quote'
    title TEXT NOT NULL,
    event_date DATE DEFAULT CURRENT_DATE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_name TEXT,
    responsible TEXT,
    location TEXT,
    status TEXT DEFAULT 'active', -- 'active' | 'inactive' | 'completed' | 'cancelled'
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_amount NUMERIC(10,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Colunas extras se já existia anteriormente
ALTER TABLE public.events_quotes ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE public.events_quotes ADD COLUMN IF NOT EXISTS responsible TEXT;
ALTER TABLE public.events_quotes ADD COLUMN IF NOT EXISTS location TEXT;
ALTER TABLE public.events_quotes ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.events_quotes ADD COLUMN IF NOT EXISTS total_amount NUMERIC(10,2) DEFAULT 0;

-- 5. Tabelas de Transmissão WhatsApp / Notificações (broadcasts & broadcast_recipients)
CREATE TABLE IF NOT EXISTS public.broadcasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message TEXT NOT NULL,
    link TEXT,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.broadcast_recipients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    broadcast_id UUID NOT NULL REFERENCES public.broadcasts(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending', -- 'pending' | 'sent' | 'failed'
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Storage Buckets (broadcasts e fotos)
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('broadcasts', 'broadcasts', true),
    ('products', 'products', true),
    ('catalogs', 'catalogs', true),
    ('themes', 'themes', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public access to broadcasts" ON storage.objects;
CREATE POLICY "Public access to broadcasts" ON storage.objects FOR SELECT USING (bucket_id IN ('broadcasts', 'products', 'catalogs', 'themes'));

DROP POLICY IF EXISTS "Upload access to broadcasts" ON storage.objects;
CREATE POLICY "Upload access to broadcasts" ON storage.objects FOR ALL USING (bucket_id IN ('broadcasts', 'products', 'catalogs', 'themes')) WITH CHECK (bucket_id IN ('broadcasts', 'products', 'catalogs', 'themes'));

-- 7. Habilitar RLS e Políticas Permissivas para as Novas Tabelas
ALTER TABLE public.events_quotes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "events_quotes_all" ON public.events_quotes;
CREATE POLICY "events_quotes_all" ON public.events_quotes FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.broadcasts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "broadcasts_all" ON public.broadcasts;
CREATE POLICY "broadcasts_all" ON public.broadcasts FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.broadcast_recipients ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "broadcast_recipients_all" ON public.broadcast_recipients;
CREATE POLICY "broadcast_recipients_all" ON public.broadcast_recipients FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "roles_all" ON public.roles;
CREATE POLICY "roles_all" ON public.roles FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "permissions_all" ON public.permissions;
CREATE POLICY "permissions_all" ON public.permissions FOR ALL USING (true) WITH CHECK (true);

-- 8. Forçar Atualização do Cache do PostgREST
NOTIFY pgrst, 'reload schema';
