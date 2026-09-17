-- ====================================================================
-- MIGRATION: Garantir colunas e permissões da tabela notifications
-- Execute no SQL Editor do Supabase (Dashboard -> SQL Editor -> Run)
-- ====================================================================

-- 1. Garantir colunas esperadas pelo sistema de notificações
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS message TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS data JSONB DEFAULT '{}';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'system';
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS read BOOLEAN DEFAULT false;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now());

-- 2. Garantir permissões de RLS para leitura, inserção, atualização e exclusão
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated all on notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON public.notifications;

CREATE POLICY "Allow authenticated all on notifications" 
ON public.notifications 
FOR ALL 
TO authenticated 
USING (true) 
WITH CHECK (true);

-- 3. Recarregar cache de esquema do PostgREST
NOTIFY pgrst, 'reload schema';
