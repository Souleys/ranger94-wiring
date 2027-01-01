-- Readings and reading photos sync only for the owner account.
-- Existing per-user checks stay in place. Other accounts keep local-only data.

drop policy if exists "own readings select" on public.meter_readings;
drop policy if exists "own readings insert" on public.meter_readings;
drop policy if exists "own readings update" on public.meter_readings;
drop policy if exists "own readings delete" on public.meter_readings;

create policy "own readings select"
on public.meter_readings
for select
to authenticated
using (
  (select auth.uid()) = user_id
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

create policy "own readings insert"
on public.meter_readings
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

create policy "own readings update"
on public.meter_readings
for update
to authenticated
using (
  (select auth.uid()) = user_id
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
)
with check (
  (select auth.uid()) = user_id
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

create policy "own readings delete"
on public.meter_readings
for delete
to authenticated
using (
  (select auth.uid()) = user_id
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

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
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

create policy "reading photos insert own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

create policy "reading photos update own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
)
with check (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

create policy "reading photos delete own"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'reading-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);
