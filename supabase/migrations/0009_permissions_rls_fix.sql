-- Migration: 0009_permissions_rls_fix.sql
-- Grant full access to authenticated users on roles and permissions tables to resolve 403 Forbidden errors on upsert.

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any to prevent conflicts
DROP POLICY IF EXISTS "Allow authenticated full access to roles" ON public.roles;
DROP POLICY IF EXISTS "Allow authenticated full access to permissions" ON public.permissions;
DROP POLICY IF EXISTS "Authenticated users full access to permissions" ON public.permissions;

-- Create policies allowing authenticated users full access
CREATE POLICY "Allow authenticated full access to roles"
    ON public.roles
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Allow authenticated full access to permissions"
    ON public.permissions
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
