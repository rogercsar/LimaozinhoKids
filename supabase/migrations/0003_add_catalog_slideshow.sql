-- Add banner_images (array) to custom_catalogs
alter table public.custom_catalogs add column if not exists banner_images text[] default '{}';

-- Migrate existing theme_image_url to banner_images if present
update public.custom_catalogs 
set banner_images = array[theme_image_url] 
where theme_image_url is not null and (banner_images is null or array_length(banner_images, 1) is null);
