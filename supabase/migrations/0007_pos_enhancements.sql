-- Migration: POS Enhancements, Finance Fixes and Multi-Tenancy visibility
-- Date: 2026-05-14

-- 1. Add discount to sales
ALTER TABLE sales ADD COLUMN IF NOT EXISTS discount NUMERIC DEFAULT 0;

-- 2. Add hero_text and hero_description to company_themes (Personalizar texto do catálogo)
ALTER TABLE company_themes ADD COLUMN IF NOT EXISTS hero_text TEXT;
ALTER TABLE company_themes ADD COLUMN IF NOT EXISTS hero_description TEXT;

-- 3. Update financial_transactions with more columns
ALTER TABLE financial_transactions ADD COLUMN IF NOT EXISTS payment_method TEXT;
ALTER TABLE financial_transactions ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE financial_transactions ADD COLUMN IF NOT EXISTS sale_id UUID;

-- 4. Create payment_machines table
CREATE TABLE IF NOT EXISTS payment_machines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- 'card', 'cash', 'other'
    status TEXT DEFAULT 'active',
    company_id UUID, -- For multi-tenant isolation
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Enable RLS and set public policies for storefront visibility
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read access" ON products;
CREATE POLICY "Allow anonymous read access" ON products FOR SELECT USING (true);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read access" ON categories;
CREATE POLICY "Allow anonymous read access" ON categories FOR SELECT USING (true);

ALTER TABLE colors ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read access" ON colors;
CREATE POLICY "Allow anonymous read access" ON colors FOR SELECT USING (true);

ALTER TABLE sizes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read access" ON sizes;
CREATE POLICY "Allow anonymous read access" ON sizes FOR SELECT USING (true);

ALTER TABLE company_themes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anonymous read access" ON company_themes;
CREATE POLICY "Allow anonymous read access" ON company_themes FOR SELECT USING (true);

-- 5. Enable RLS and set policies for payment_machines
ALTER TABLE payment_machines ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated all access" ON payment_machines;
CREATE POLICY "Allow authenticated all access" ON payment_machines FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 6. Add 'cancelled' to sale_status enum if it exists
DO $$ 
BEGIN 
    IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'sale_status') THEN
        ALTER TYPE sale_status ADD VALUE IF NOT EXISTS 'cancelled';
    END IF;
END $$;

-- 7. Enable RLS and set policies for financial_transactions
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated all access" ON financial_transactions;
CREATE POLICY "Allow authenticated all access" ON financial_transactions FOR ALL TO authenticated USING (true) WITH CHECK (true);
