-- ====================================================================
-- MIGRATION: Adicionar campos de Campanhas na tabela events_quotes
-- Execute este script no SQL Editor do seu Supabase Dashboard
-- (Dashboard -> SQL Editor -> New Query -> Run)
-- ====================================================================

ALTER TABLE public.events_quotes
    ADD COLUMN IF NOT EXISTS start_date DATE,
    ADD COLUMN IF NOT EXISTS end_date DATE,
    ADD COLUMN IF NOT EXISTS target_amount NUMERIC(12, 2) DEFAULT 0;

-- Sincronizar dados pré-existentes se houver
UPDATE public.events_quotes 
SET start_date = event_date::date 
WHERE start_date IS NULL AND event_date IS NOT NULL;

-- Notificar PostgREST para recarregar o schema cache da API
NOTIFY pgrst, 'reload schema';
