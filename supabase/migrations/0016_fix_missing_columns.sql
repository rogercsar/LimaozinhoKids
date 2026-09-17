-- ====================================================================
-- MIGRATION: Adicionar colunas ausentes no banco Supabase
-- Execute este script no SQL Editor do seu Supabase Dashboard
-- (Dashboard -> SQL Editor -> New Query -> Run)
-- ====================================================================

-- 1. Tabela financial_transactions (Corrige o erro de 'status' e colunas relacionadas ao PDV/Vendas)
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'paid';
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS payment_method TEXT;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS sale_id UUID;

-- 2. Tabela sales (Corrige o erro de 'installments' / parcelamento)
ALTER TABLE public.sales ADD COLUMN IF NOT EXISTS installments INTEGER DEFAULT 1;

-- 3. Tabela customers (CPF e preferências)
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS cpf TEXT;
ALTER TABLE public.customers ADD COLUMN IF NOT EXISTS size_preference TEXT;

-- 4. Tabela products (SKU e estoque mínimo de alerta)
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS sku TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS min_stock INTEGER DEFAULT 2;

-- 5. Tabela company_themes (Redes sociais e timestamps)
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS instagram_url TEXT;
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now());

-- 6. Tabela payment_settings (Timestamps)
ALTER TABLE public.payment_settings ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now());

-- 7. Tabela cash_closures (Fechamento e abertura de caixa)
ALTER TABLE public.cash_closures ADD COLUMN IF NOT EXISTS opening_time TIMESTAMPTZ;
ALTER TABLE public.cash_closures ADD COLUMN IF NOT EXISTS closing_time TIMESTAMPTZ;
ALTER TABLE public.cash_closures ADD COLUMN IF NOT EXISTS total_sales NUMERIC(10,2) DEFAULT 0;
ALTER TABLE public.cash_closures ADD COLUMN IF NOT EXISTS total_income NUMERIC(10,2) DEFAULT 0;
ALTER TABLE public.cash_closures ADD COLUMN IF NOT EXISTS total_expense NUMERIC(10,2) DEFAULT 0;

-- 8. Tabela notifications (Notificações do sistema)
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'system';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false;

-- Força a recarga imediata do schema cache da API REST do Supabase (PostgREST)
NOTIFY pgrst, 'reload schema';
