-- ====================================================================
-- MIGRATION: 0019_financial_enhancements.sql
-- Módulo Financeiro Completo:
-- 1. Bancos e Contas Financeiras (Caixas, Contas Correntes, Carteiras Digitais)
-- 2. Centros de Custos
-- 3. Plano de Contas (Estruturação de Receitas, Custos CMV e Despesas)
-- 4. Extensão de Transações Financeiras (Vínculos, Transferências e Vencimento)
-- Execute este script no SQL Editor do seu Supabase Dashboard
-- ====================================================================

-- 1. Tabela de Bancos e Contas
CREATE TABLE IF NOT EXISTS public.bank_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'checking', -- 'checking', 'cash', 'digital_wallet', 'savings'
    bank_name TEXT,
    agency TEXT,
    account_number TEXT,
    initial_balance NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    color TEXT DEFAULT '#65B32E',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Tabela de Centros de Custos
CREATE TABLE IF NOT EXISTS public.cost_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT,
    name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabela de Plano de Contas
CREATE TABLE IF NOT EXISTS public.chart_of_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'expense', -- 'income', 'expense', 'cost'
    category_group TEXT,
    cost_center_id UUID REFERENCES public.cost_centers(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.chart_of_accounts ADD COLUMN IF NOT EXISTS cost_center_id UUID REFERENCES public.cost_centers(id) ON DELETE SET NULL;

-- 4. Atualização da tabela financial_transactions
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS destination_account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS chart_account_id UUID REFERENCES public.chart_of_accounts(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS cost_center_id UUID REFERENCES public.cost_centers(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS document_number TEXT;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS due_date DATE;

-- 5. Habilitar RLS e criar políticas de acesso
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated full access to bank_accounts" ON public.bank_accounts;
CREATE POLICY "Allow authenticated full access to bank_accounts"
    ON public.bank_accounts FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.cost_centers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated full access to cost_centers" ON public.cost_centers;
CREATE POLICY "Allow authenticated full access to cost_centers"
    ON public.cost_centers FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.chart_of_accounts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated full access to chart_of_accounts" ON public.chart_of_accounts;
CREATE POLICY "Allow authenticated full access to chart_of_accounts"
    ON public.chart_of_accounts FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 6. Recarrega o cache do PostgREST
NOTIFY pgrst, 'reload schema';
