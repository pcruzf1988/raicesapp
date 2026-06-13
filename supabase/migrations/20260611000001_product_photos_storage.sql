-- Public bucket for product photos: catalog images are meant to be seen by
-- anyone, served via Supabase Storage's CDN. Writes are owner-only via RLS.
insert into storage.buckets (id, name, public)
values ('product-photos', 'product-photos', true)
on conflict (id) do nothing;

-- Public read of any object in the bucket.
create policy "product_photos_public_read"
  on storage.objects for select
  using (bucket_id = 'product-photos');

-- Owner-only writes. Path convention: {auth.uid()}/{product_id}/{filename},
-- so the first path segment must equal the uploader's uid.
create policy "product_photos_owner_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "product_photos_owner_update"
  on storage.objects for update
  using (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

create policy "product_photos_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'product-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
