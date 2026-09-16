-- ====================================================================
-- CRIAR OU CORRIGIR USUÁRIO ADMINISTRADOR (Sem Erro 500 de Schema)
-- Email: rogercsardev@gmail.com
-- Senha: Admin@147!
-- Cargo: admin
--
-- Execute no SQL Editor do Supabase:
-- https://supabase.com/dashboard/project/zzqgnzssgjfyvvoybrzr/sql/new
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$
DECLARE
    admin_uid UUID := 'a0000000-0000-0000-0000-000000000001';
BEGIN
    -- 1. Remove qualquer registro anterior com campos quebrados/nulos
    DELETE FROM auth.identities WHERE user_id IN (SELECT id FROM auth.users WHERE email = 'rogercsardev@gmail.com');
    DELETE FROM auth.users WHERE email = 'rogercsardev@gmail.com';

    -- 2. Insere no auth.users com todas as colunas de texto não-nulas exigidas pelo GoTrue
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

    -- 3. Insere a identidade correspondente em auth.identities (obrigatório para evitar erro 500 no login)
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

    -- 4. Insere / Atualiza no public.profiles
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (admin_uid, 'rogercsardev@gmail.com', 'Administrador Limãozinho Kids', 'admin'::user_role)
    ON CONFLICT (id) DO UPDATE 
    SET role = 'admin'::user_role,
        full_name = 'Administrador Limãozinho Kids',
        email = 'rogercsardev@gmail.com';

    RAISE NOTICE '✅ Usuário admin configurado com sucesso! Email: rogercsardev@gmail.com (ID: %)', admin_uid;
END $$;
