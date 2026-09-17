-- ====================================================================
-- MIGRAÇÃO: ADICIONAR COLUNAS FALTANTES NA TABELA public.profiles
-- Execute no SQL Editor do Supabase se desejar rodar apenas esta migração:
-- https://supabase.com/dashboard/project/zzqgnzssgjfyvvoybrzr/sql/new
-- ====================================================================

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role_id UUID;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS admission_date DATE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS commission_percentage NUMERIC(5,2) DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN DEFAULT false;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Recarregar cache do schema do Supabase/PostgREST
NOTIFY pgrst, 'reload schema';
