-- Create Roles table
create table if not exists roles (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Permissions table (Granular)
create table if not exists permissions (
  id uuid default uuid_generate_v4() primary key,
  role_id uuid references roles(id) on delete cascade not null,
  module_name text not null,
  can_view boolean default false,
  can_create boolean default false,
  can_edit boolean default false,
  can_delete boolean default false,
  can_manage boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(role_id, module_name)
);

-- Update Profiles to link to Roles (Safe column addition)
do $$ 
begin 
    if not exists (select 1 from information_schema.columns where table_name='profiles' and column_name='role_id') then
        alter table profiles add column role_id uuid references roles(id);
    end if;
end $$;

-- Insert Default Roles
insert into roles (id, name, description) values 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Administrador', 'Acesso total ao sistema'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'Gerente', 'Acesso administrativo de gestão'),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Funcionário', 'Acesso operacional limitado')
on conflict (id) do update set name = excluded.name, description = excluded.description;

-- Insert Permissions
-- Admin
insert into permissions (role_id, module_name, can_view, can_create, can_edit, can_delete, can_manage)
values 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'products', true, true, true, true, true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'sales', true, true, true, true, true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'finance', true, true, true, true, true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'customers', true, true, true, true, true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'suppliers', true, true, true, true, true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'users', true, true, true, true, true),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'settings', true, true, true, true, true)
on conflict (role_id, module_name) do nothing;

-- Gerente
insert into permissions (role_id, module_name, can_view, can_create, can_edit, can_delete, can_manage)
values 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'products', true, true, true, true, false),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'sales', true, true, true, true, false),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'customers', true, true, true, true, false),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', 'finance', true, true, true, false, false)
on conflict (role_id, module_name) do nothing;

-- Funcionário
insert into permissions (role_id, module_name, can_view, can_create, can_edit, can_delete, can_manage)
values 
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'products', true, false, false, false, false),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'sales', true, true, false, false, false),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'customers', true, true, true, false, false),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'finance', false, false, false, false, false)
on conflict (role_id, module_name) do nothing;

-- Sync profiles
update profiles set role_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11' where role = 'admin' and role_id is null;
update profiles set role_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22' where role = 'manager' and role_id is null;
update profiles set role_id = 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33' where role = 'employee' and role_id is null;
