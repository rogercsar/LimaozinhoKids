-- Add title and subtitle to custom_catalogs
alter table public.custom_catalogs add column if not exists title text;
alter table public.custom_catalogs add column if not exists subtitle text;

-- Update existing records to use name/description as defaults
update public.custom_catalogs set title = name where title is null;
update public.custom_catalogs set subtitle = description where subtitle is null;
