-- Migration: Add missing columns to events_quotes
-- A tabela já existe, mas precisa das colunas usadas pelo formulário

-- Coluna: nome do cliente (texto livre, além da FK customer_id)
ALTER TABLE public.events_quotes
    ADD COLUMN IF NOT EXISTS customer_name TEXT,
    ADD COLUMN IF NOT EXISTS responsible TEXT,
    ADD COLUMN IF NOT EXISTS location TEXT,
    ADD COLUMN IF NOT EXISTS items JSONB NOT NULL DEFAULT '[]'::jsonb;
