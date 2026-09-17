-- ====================================================================
-- MIGRATION: Liberar Bucket e Permissões RLS para Avatares
-- Execute este script no SQL Editor do Supabase (Dashboard -> SQL Editor)
-- ====================================================================

-- 1. Garante que o bucket 'avatars' exista e seja público
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Permite leitura pública de avatares
DROP POLICY IF EXISTS "Public access to avatars" ON storage.objects;
CREATE POLICY "Public access to avatars" ON storage.objects 
FOR SELECT USING (bucket_id = 'avatars');

-- 3. Permite upload e atualização de avatares
DROP POLICY IF EXISTS "Allow upload to avatars" ON storage.objects;
CREATE POLICY "Allow upload to avatars" ON storage.objects 
FOR ALL USING (bucket_id = 'avatars') WITH CHECK (bucket_id = 'avatars');
