-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ROLES ENUM
create type user_role as enum ('admin', 'employee');

-- PROFILES (Extends Supabase Auth)
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  cpf text,
  role user_role default 'employee',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SUPPLIERS
create table suppliers (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  cnpj_cpf text,
  contact_info text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CUSTOMERS
create table customers (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  phone text,
  email text,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- PRODUCTS
create table products (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  category text,
  size text,
  color text,
  barcode text unique,
  cost_price numeric(10,2) not null default 0,
  sale_price numeric(10,2) not null default 0,
  stock_quantity integer not null default 0,
  min_stock_alert integer default 5,
  supplier_id uuid references suppliers(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SALES
create table sales (
  id uuid default uuid_generate_v4() primary key,
  customer_id uuid references customers(id),
  user_id uuid references profiles(id), -- Employee who made the sale
  total_amount numeric(10,2) not null,
  payment_method text, -- 'credit', 'debit', 'cash', 'pix'
  status text default 'completed', -- 'pending', 'completed', 'cancelled'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SALE ITEMS
create table sale_items (
  id uuid default uuid_generate_v4() primary key,
  sale_id uuid references sales(id) on delete cascade not null,
  product_id uuid references products(id),
  quantity integer not null default 1,
  unit_price numeric(10,2) not null, -- Price at the moment of sale
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- FINANCIAL TRANSACTIONS
create table financial_transactions (
  id uuid default uuid_generate_v4() primary key,
  type text not null, -- 'income' or 'expense'
  amount numeric(10,2) not null,
  description text,
  category text,
  date timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS POLICIES (Example: Basic Security)
alter table profiles enable row level security;
alter table products enable row level security;
alter table sales enable row level security;

-- Allow read for authenticated users
create policy "Public read for authenticated users" on products for select using (auth.role() = 'authenticated');
create policy "Public read for authenticated users" on customers for select using (auth.role() = 'authenticated');
