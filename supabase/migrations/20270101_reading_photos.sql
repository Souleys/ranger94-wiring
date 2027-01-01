-- Applied to project hmuzhkpreqhjhxtrshhu as reading_photos_bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'reading-photos',
  'reading-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "reading photos select own" on storage.objects;
drop policy if exists "reading photos insert own" on storage.objects;
drop policy if exists "reading photos update own" on storage.objects;
drop policy if exists "reading photos delete own" on storage.objects;

create policy "reading photos select own"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "reading photos insert own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "reading photos update own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
)
with check (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

create policy "reading photos delete own"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);
