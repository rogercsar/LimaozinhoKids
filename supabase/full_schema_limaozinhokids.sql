-- ====================================================================
-- BANCO DE DADOS COMPLETO - LIMÃOZINHO KIDS
-- Execute este script no SQL Editor do Supabase (projeto: https://zzqgnzssgjfyvvoybrzr.supabase.co)
-- ====================================================================

-- 1. EXTENSÕES NECESSÁRIAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TIPOS E ENUMS
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('admin', 'employee');
    END IF;
END $$;

-- 3. PROFILES (Vinculado ao Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    cpf TEXT,
    role user_role DEFAULT 'employee',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. CONFIGURAÇÕES DO SITE / TEMA VISUAL (Limãozinho Kids)
CREATE TABLE IF NOT EXISTS public.company_themes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name TEXT DEFAULT 'Limãozinho Kids',
    title TEXT DEFAULT 'Limãozinho Kids - Moda Infantil e Juvenil',
    description TEXT DEFAULT 'Moda infantil e Juvenil para pequenos cheios de estilo!',
    hero_text TEXT DEFAULT 'Roupas fofas, confortáveis e cheias de <span style="color: #65B32E">alegria</span>!',
    hero_description TEXT DEFAULT 'Peças infantis e juvenis selecionadas com todo o carinho para vestir sorrisos.',
    logo_url TEXT DEFAULT '/logo.png',
    address TEXT DEFAULT 'Av. Brasil, 502 CPA-II, Cuiabá, MT - CEP 78055-508',
    phone TEXT DEFAULT '(65) 99999-9999',
    whatsapp_url TEXT DEFAULT 'https://api.whatsapp.com/message/R2KF3JZGCEPUI1?autoload=1&app_absent=0&utm_source=ig',
    business_hours TEXT DEFAULT 'Segunda a Domingo: 09:00 às 18:00',
    email TEXT DEFAULT 'contato@limaozinhokids.com.br',
    instagram TEXT DEFAULT 'https://www.instagram.com/limaozinhokids',
    template_name TEXT DEFAULT 'default',
    primary_color TEXT DEFAULT '#65B32E',
    secondary_color TEXT DEFAULT '#FACC15',
    text_color TEXT DEFAULT '#171717',
    background_color TEXT DEFAULT '#FAFAFA',
    background_image_url TEXT,
    banner_url TEXT,
    banner_images TEXT[] DEFAULT '{}',
    font_family TEXT DEFAULT 'Outfit',
    zapi_instance_id TEXT,
    zapi_token TEXT,
    zapi_recipient TEXT,
    zapi_client_token TEXT,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Garante que colunas adicionadas posteriormente existam caso a tabela já tenha sido criada antes
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS address TEXT DEFAULT 'Av. Brasil, 502 CPA-II, Cuiabá, MT - CEP 78055-508';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS business_hours TEXT DEFAULT 'Segunda a Domingo: 09:00 às 18:00';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS whatsapp_url TEXT DEFAULT 'https://api.whatsapp.com/message/R2KF3JZGCEPUI1?autoload=1&app_absent=0&utm_source=ig';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS phone TEXT DEFAULT '(65) 99999-9999';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS email TEXT DEFAULT 'contato@limaozinhokids.com.br';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS instagram TEXT DEFAULT 'https://www.instagram.com/limaozinhokids';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS hero_text TEXT DEFAULT 'Roupas fofas, confortáveis e cheias de <span style="color: #65B32E">alegria</span>!';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS hero_description TEXT DEFAULT 'Peças infantis e juvenis selecionadas com todo o carinho para vestir sorrisos.';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS banner_images TEXT[] DEFAULT '{}';
ALTER TABLE public.company_themes ADD COLUMN IF NOT EXISTS landing_config JSONB DEFAULT '{}'::jsonb;

-- 5. TABELAS DE APOIO (Categorias, Tamanhos, Cores)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.sizes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.colors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    hex TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. FORNECEDORES (Com API de busca por CEP e CNPJ)
CREATE TABLE IF NOT EXISTS public.suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    cnpj TEXT,
    cpf TEXT,
    phone TEXT,
    email TEXT,
    cep TEXT,
    address TEXT,
    contact_name TEXT,
    products TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. CLIENTES (Com Nome da Criança, Data de Nascimento e Busca CEP)
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT,
    whatsapp TEXT,
    email TEXT,
    cep TEXT,
    address TEXT,
    cpf_cnpj TEXT,
    child_name TEXT,
    child_birth_date DATE,
    birth_date DATE,
    gender TEXT,
    is_active BOOLEAN DEFAULT true,
    notes TEXT,
    measurements TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. PRODUTOS / ESTOQUE (3 Fotos, Masc/Fem/Unissex, Preços e Quantidades)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    category TEXT,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    size TEXT,
    size_id UUID REFERENCES public.sizes(id) ON DELETE SET NULL,
    color TEXT,
    color_id UUID REFERENCES public.colors(id) ON DELETE SET NULL,
    gender TEXT DEFAULT 'Unissex', -- 'Masc', 'Feminino', 'Unissex'
    barcode TEXT UNIQUE,
    cost_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    sale_price NUMERIC(10,2) NOT NULL DEFAULT 0,
    quantity INTEGER NOT NULL DEFAULT 0,
    stock_quantity INTEGER NOT NULL DEFAULT 0,
    min_stock_alert INTEGER DEFAULT 5,
    supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
    description TEXT,
    image_url TEXT,
    image_url_2 TEXT,
    image_url_3 TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. CONFIGURAÇÕES DE PAGAMENTO ONLINE (PagBank)
CREATE TABLE IF NOT EXISTS public.payment_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT DEFAULT 'pagbank', -- 'pagbank'
    account_email TEXT,
    api_token TEXT,
    sandbox BOOLEAN DEFAULT false,
    accept_pix BOOLEAN DEFAULT true,
    accept_credit_card BOOLEAN DEFAULT true,
    accept_debit_card BOOLEAN DEFAULT true,
    installments_max INTEGER DEFAULT 12,
    installments_free INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 10. MÁQUINAS DE CARTÃO / FORMAS PRESENCIAIS
CREATE TABLE IF NOT EXISTS public.payment_machines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'card', -- 'card', 'cash', 'pix'
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 11. VENDAS E ITENS
CREATE TABLE IF NOT EXISTS public.sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    total_amount NUMERIC(10,2) NOT NULL,
    discount NUMERIC(10,2) DEFAULT 0,
    delivery_fee NUMERIC(10,2) DEFAULT 0,
    payment_method TEXT, -- 'pix', 'credit', 'debit', 'cash', 'pagbank_online'
    payment_details JSONB,
    installments INTEGER DEFAULT 1,
    status TEXT DEFAULT 'completed', -- 'pending', 'completed', 'cancelled'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.sale_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_id UUID REFERENCES public.sales(id) ON DELETE CASCADE NOT NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12. CONTAS BANCÁRIAS E CAIXAS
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

-- 12.1 CENTROS DE CUSTO
CREATE TABLE IF NOT EXISTS public.cost_centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT,
    name TEXT NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 12.2 PLANO DE CONTAS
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

-- 12.3 TRANSAÇÕES FINANCEIRAS
CREATE TABLE IF NOT EXISTS public.financial_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT NOT NULL, -- 'income', 'expense' ou 'transfer'
    amount NUMERIC(10,2) NOT NULL,
    description TEXT,
    category TEXT,
    status TEXT DEFAULT 'paid', -- 'paid' ou 'pending'
    payment_method TEXT,
    customer_name TEXT,
    sale_id UUID,
    account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL,
    destination_account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL,
    chart_account_id UUID REFERENCES public.chart_of_accounts(id) ON DELETE SET NULL,
    cost_center_id UUID REFERENCES public.cost_centers(id) ON DELETE SET NULL,
    document_number TEXT,
    due_date DATE,
    date TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Garante colunas adicionais de transações caso a tabela já tenha sido criada anteriormente
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'paid';
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS payment_method TEXT;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS customer_name TEXT;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS sale_id UUID;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS destination_account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS chart_account_id UUID REFERENCES public.chart_of_accounts(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS cost_center_id UUID REFERENCES public.cost_centers(id) ON DELETE SET NULL;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS document_number TEXT;
ALTER TABLE public.financial_transactions ADD COLUMN IF NOT EXISTS due_date DATE;

-- 13. ENTREGAS / DELIVERY
CREATE TABLE IF NOT EXISTS public.deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sale_id UUID REFERENCES public.sales(id) ON DELETE CASCADE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    address TEXT NOT NULL,
    fee NUMERIC(10,2) DEFAULT 0,
    status TEXT DEFAULT 'pending', -- 'pending', 'in_transit', 'delivered', 'cancelled'
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 14. FECHAMENTO DE CAIXA
CREATE TABLE IF NOT EXISTS public.cash_closures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    initial_amount NUMERIC(10,2) DEFAULT 0,
    final_amount NUMERIC(10,2) DEFAULT 0,
    difference NUMERIC(10,2) DEFAULT 0,
    status TEXT DEFAULT 'closed',
    notes TEXT,
    closed_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 15. CATÁLOGOS PERSONALIZADOS
CREATE TABLE IF NOT EXISTS public.custom_catalogs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    title TEXT,
    subtitle TEXT,
    description TEXT,
    slug TEXT UNIQUE,
    product_ids UUID[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 16. NOTIFICAÇÕES
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ====================================================================
-- SEGURANÇA E POLÍTICAS RLS (Row Level Security)
-- ====================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.colors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_machines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cash_closures ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_catalogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Políticas Públicas de Leitura (Catálogo e Tema do Site)
DROP POLICY IF EXISTS "Public read access company_themes" ON public.company_themes;
CREATE POLICY "Public read access company_themes" ON public.company_themes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read access products" ON public.products;
CREATE POLICY "Public read access products" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read access categories" ON public.categories;
CREATE POLICY "Public read access categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read access sizes" ON public.sizes;
CREATE POLICY "Public read access sizes" ON public.sizes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read access colors" ON public.colors;
CREATE POLICY "Public read access colors" ON public.colors FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read access custom_catalogs" ON public.custom_catalogs;
CREATE POLICY "Public read access custom_catalogs" ON public.custom_catalogs FOR SELECT USING (true);

-- Acesso total autenticado para administradores e funcionários
DO $$ 
DECLARE
    tbl text;
BEGIN
    FOR tbl IN 
        SELECT tablename FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename IN (
            'profiles', 'company_themes', 'categories', 'sizes', 'colors', 
            'suppliers', 'customers', 'products', 'payment_settings', 
            'payment_machines', 'sales', 'sale_items', 'financial_transactions', 
            'deliveries', 'cash_closures', 'custom_catalogs', 'notifications'
        )
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS "Allow authenticated all on %I" ON public.%I', tbl, tbl);
        EXECUTE format('CREATE POLICY "Allow authenticated all on %I" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', tbl, tbl);
    END LOOP;
END $$;

-- Permitir criação e atualização do company_themes para autenticados ou primeiro setup
DROP POLICY IF EXISTS "Allow setup company_themes" ON public.company_themes;
CREATE POLICY "Allow setup company_themes" ON public.company_themes FOR ALL USING (true) WITH CHECK (true);

-- ====================================================================
-- SEED INICIAL: DADOS ESSENCIAIS LIMÃOZINHO KIDS
-- ====================================================================

-- Tema Padrão do Limãozinho Kids
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM public.company_themes LIMIT 1) THEN
        INSERT INTO public.company_themes (
            company_name, title, description, hero_text, hero_description,
            logo_url, primary_color, secondary_color, text_color, background_color, font_family,
            address, business_hours, whatsapp_url
        ) VALUES (
            'Limãozinho Kids',
            'Limãozinho Kids - Moda Infantil e Juvenil',
            'Moda infantil e Juvenil para pequenos cheios de estilo!',
            'Roupas fofas, confortáveis e cheias de <span style="color: #65B32E">alegria</span>!',
            'Peças infantis e juvenis selecionadas com todo o carinho para vestir sorrisos.',
            '/logo.png',
            '#65B32E',
            '#FACC15',
            '#171717',
            '#FAFAFA',
            'Outfit',
            'Av. Brasil, 502 CPA-II, Cuiabá, MT - CEP 78055-508',
            'Segunda a Domingo: 09:00 às 18:00',
            'https://api.whatsapp.com/message/R2KF3JZGCEPUI1?autoload=1&app_absent=0&utm_source=ig'
        );
    END IF;
END $$;

-- Categorias Infantis Iniciais
INSERT INTO public.categories (name) VALUES
    ('Meninos'),
    ('Meninas'),
    ('Bebês'),
    ('Conjuntos'),
    ('Vestidos'),
    ('Camisetas & Polos'),
    ('Bermudas & Shorts'),
    ('Calçados'),
    ('Pijamas'),
    ('Acessórios')
ON CONFLICT (name) DO NOTHING;

-- Tamanhos Infantis
INSERT INTO public.sizes (name) VALUES
    ('RN'), ('P'), ('M'), ('G'), ('GG'),
    ('1 ano'), ('2 anos'), ('3 anos'), ('4 anos'),
    ('6 anos'), ('8 anos'), ('10 anos'), ('12 anos'),
    ('14 anos'), ('16 anos')
ON CONFLICT (name) DO NOTHING;

-- Cores Iniciais
INSERT INTO public.colors (name, hex) VALUES
    ('Verde Limão', '#65B32E'),
    ('Amarelo', '#FACC15'),
    ('Azul Celeste', '#38BDF8'),
    ('Rosa Bebê', '#F472B6'),
    ('Branco', '#FFFFFF'),
    ('Marinho', '#1E3A8A'),
    ('Cinza Mescla', '#9CA3AF'),
    ('Vermelho', '#EF4444')
ON CONFLICT (name) DO NOTHING;

-- Configuração inicial PagBank
INSERT INTO public.payment_settings (
    provider, account_email, sandbox, accept_pix, accept_credit_card, accept_debit_card
) VALUES (
    'pagbank', 'financeiro@limaozinhokids.com.br', true, true, true, true
) ON CONFLICT DO NOTHING;

-- Terminais de pagamento padrão
INSERT INTO public.payment_machines (name, type, status) VALUES
    ('Máquina Balcão - PagBank', 'card', 'active'),
    ('Pix Online / QR Code', 'pix', 'active'),
    ('Dinheiro em Espécie', 'cash', 'active')
ON CONFLICT DO NOTHING;

-- ====================================================================
-- STORAGE BUCKETS (Imagens de Produtos, Temas e Catálogos)
-- ====================================================================
INSERT INTO storage.buckets (id, name, public) 
VALUES 
    ('products', 'products', true),
    ('catalogs', 'catalogs', true),
    ('themes', 'themes', true),
    ('avatars', 'avatars', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Políticas de Storage para acesso público das imagens
DROP POLICY IF EXISTS "Public access to products images" ON storage.objects;
CREATE POLICY "Public access to products images" ON storage.objects FOR SELECT USING (bucket_id IN ('products', 'catalogs', 'themes', 'avatars'));

DROP POLICY IF EXISTS "Authenticated upload to storage" ON storage.objects;
CREATE POLICY "Authenticated upload to storage" ON storage.objects FOR ALL TO authenticated USING (bucket_id IN ('products', 'catalogs', 'themes', 'avatars')) WITH CHECK (bucket_id IN ('products', 'catalogs', 'themes', 'avatars'));

DROP POLICY IF EXISTS "Public upload to storage fallback" ON storage.objects;
CREATE POLICY "Public upload to storage fallback" ON storage.objects FOR INSERT WITH CHECK (bucket_id IN ('products', 'catalogs', 'themes', 'avatars'));

-- ====================================================================
-- CRIAÇÃO DO USUÁRIO ADMINISTRADOR (Sem Erro 500 de Schema)
-- Email: rogercsardev@gmail.com
-- Senha: Admin@147!
-- ====================================================================
DO $$
DECLARE
    admin_uid UUID := 'a0000000-0000-0000-0000-000000000001';
BEGIN
    DELETE FROM auth.identities WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'rogercsardev@gmail.com');
    DELETE FROM auth.users WHERE email = 'rogercsardev@gmail.com';

    INSERT INTO auth.users (
        id,
        instance_id,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        role,
        aud,
        confirmation_token,
        recovery_token,
        email_change_token_new,
        email_change,
        phone,
        phone_change,
        phone_change_token,
        email_change_token_current,
        reauthentication_token,
        is_super_admin
    ) VALUES (
        admin_uid,
        '00000000-0000-0000-0000-000000000000',
        'rogercsardev@gmail.com',
        crypt('Admin@147!', gen_salt('bf')),
        now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        '{"full_name":"Administrador","role":"admin"}'::jsonb,
        now(),
        now(),
        'authenticated',
        'authenticated',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        '',
        false
    );

    INSERT INTO auth.identities (
        id,
        user_id,
        identity_data,
        provider,
        provider_id,
        last_sign_in_at,
        created_at,
        updated_at
    ) VALUES (
        admin_uid,
        admin_uid,
        json_build_object('sub', admin_uid::text, 'email', 'rogercsardev@gmail.com')::jsonb,
        'email',
        'rogercsardev@gmail.com',
        now(),
        now(),
        now()
    );

    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (admin_uid, 'rogercsardev@gmail.com', 'Administrador Limãozinho Kids', 'admin'::user_role)
    ON CONFLICT (id) DO UPDATE 
    SET role = 'admin'::user_role,
        full_name = 'Administrador Limãozinho Kids',
        email = 'rogercsardev@gmail.com';
END $$;

