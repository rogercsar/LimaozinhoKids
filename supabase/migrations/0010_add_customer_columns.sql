-- Migration: 0010_add_customer_columns.sql
-- Add missing customer columns (cep, whatsapp, cpf_cnpj, birth_date, gender, is_active, notes, measurements) to public.customers

ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS cep text;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS whatsapp text;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS cpf_cnpj text;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS birth_date date;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS gender text;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS notes text;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS measurements text;
