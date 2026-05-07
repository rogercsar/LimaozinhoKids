-- Add design customization fields to custom_catalogs
alter table public.custom_catalogs add column if not exists primary_color text;
alter table public.custom_catalogs add column if not exists secondary_color text;
alter table public.custom_catalogs add column if not exists text_color text;
alter table public.custom_catalogs add column if not exists background_color text;
alter table public.custom_catalogs add column if not exists font_family text;
