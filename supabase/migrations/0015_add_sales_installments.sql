-- ====================================================================
-- MIGRATION: Adicionar coluna 'installments' na tabela public.sales
-- Execute no SQL Editor do Supabase (Dashboard -> SQL Editor)
-- ====================================================================

ALTER TABLE public.sales 
ADD COLUMN IF NOT EXISTS installments INTEGER DEFAULT 1;

-- Recarregar schema cache do PostgREST
NOTIFY pgrst, 'reload schema';
