-- Ensure storage buckets exist for broadcasts and products
insert into storage.buckets (id, name, public)
values 
  ('broadcasts', 'broadcasts', true),
  ('products', 'products', true),
  ('public', 'public', true)
on conflict (id) do update set public = true;

-- Policy to allow public reads and uploads
create policy "Public Access Broadcasts" on storage.objects for select using (bucket_id = 'broadcasts');
create policy "Public Upload Broadcasts" on storage.objects for insert with check (bucket_id = 'broadcasts');
create policy "Public Access Products" on storage.objects for select using (bucket_id = 'products');
create policy "Public Upload Products" on storage.objects for insert with check (bucket_id = 'products');
