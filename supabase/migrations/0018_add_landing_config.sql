-- ====================================================================
-- MIGRATION: Adicionar coluna landing_config na tabela company_themes
-- Permite que o administrador edite todo o conteúdo da landing page
-- (Avisos, Hero, Categorias, Destaques, Diferenciais, Promoções, Loja & Horários)
-- Execute este script no SQL Editor do seu Supabase Dashboard
-- (Dashboard -> SQL Editor -> New Query -> Run)
-- ====================================================================

-- 1. Adiciona a coluna landing_config caso não exista
ALTER TABLE public.company_themes 
ADD COLUMN IF NOT EXISTS landing_config JSONB DEFAULT '{}'::jsonb;

-- 2. Recarrega o cache do PostgREST imediatamente
NOTIFY pgrst, 'reload schema';
