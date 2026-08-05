-- Migration: 0011_add_profile_columns.sql
-- Add missing profile columns (phone, admission_date, commission_percentage, must_change_password, avatar_url) to public.profiles

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS admission_date date;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS commission_percentage numeric(5,2) DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS must_change_password boolean DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url text;
