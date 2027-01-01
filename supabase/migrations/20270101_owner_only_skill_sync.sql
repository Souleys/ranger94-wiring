-- Custom skills sync only for the owner account.
-- Existing per-user checks stay in place. Other accounts keep skills on the device.

drop policy if exists "own skills select" on public.assistant_skills;
drop policy if exists "own skills insert" on public.assistant_skills;
drop policy if exists "own skills update" on public.assistant_skills;
drop policy if exists "own skills delete" on public.assistant_skills;

create policy "own skills select"
on public.assistant_skills
for select
to authenticated
using (
  (select auth.uid()) = user_id
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

create policy "own skills insert"
on public.assistant_skills
for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);

create policy "own skills update"
on public.assistant_skills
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

create policy "own skills delete"
on public.assistant_skills
for delete
to authenticated
using (
  (select auth.uid()) = user_id
  and (select auth.uid()) = '617aedd2-0350-4ac6-8891-2279ed131f49'::uuid
);
