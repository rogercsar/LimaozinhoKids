-- Add banner_images to company_themes
alter table public.company_themes add column if not exists banner_images text[] default '{}';

-- Migrate existing banner_url
update public.company_themes 
set banner_images = array[banner_url] 
where banner_url is not null and (banner_images is null or array_length(banner_images, 1) is null);
