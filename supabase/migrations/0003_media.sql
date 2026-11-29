-- MigsFlow Studio: photo and logo uploads (Phase 3, Milestone 3.4).
--
-- HOW TO RUN IT: Supabase > SQL Editor > New query, paste this whole file, Run. Once.
-- (After 0001 and 0002.)
--
-- In plain words:
--   - A private storage "bucket" (folder) called media. Each account's
--     pictures go in their own sub-folder, named after the account's id.
--     Nobody can see the folder from the internet; Studio's own page
--     /media/<id> checks who is asking and only then shows the picture.
--   - The bucket only accepts pictures (JPG, PNG, WebP, GIF) up to 5 MB.
--   - A "media" table lists each picture's details (name, size …) for the
--     Media library, with the same own-rows-only rules as the other tables.
--   - Each account can keep up to 300 pictures, so nobody can fill the storage.

-- The bucket. "public = false": no public addresses at all.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Files: only in your own folder ("<your id>/<picture id>.<type>"), and the
-- two-step rule applies here too.
create policy "media files: read own" on storage.objects
  for select to authenticated using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.mfa_ok()
  );
create policy "media files: add own" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.mfa_ok()
  );
create policy "media files: replace own" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text and public.mfa_ok())
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text and public.mfa_ok());
create policy "media files: delete own" on storage.objects
  for delete to authenticated using (
    bucket_id = 'media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.mfa_ok()
  );

-- The list of pictures, for the Media library.
create table public.media (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Where the file is in the bucket. Must be inside the owner's own folder.
  path text not null unique,
  name text not null check (char_length(name) between 1 and 200),
  type text not null check (type in ('image/jpeg', 'image/png', 'image/webp', 'image/gif')),
  width integer not null check (width between 1 and 10000),
  height integer not null check (height between 1 and 10000),
  size integer not null check (size between 1 and 5242880),
  created_at timestamptz not null default now(),
  check (path like owner_id::text || '/%')
);
create index media_owner on public.media (owner_id, created_at desc);
alter table public.media enable row level security;

-- Counts YOUR pictures, for the 300 limit. security definer so the count
-- doesn't depend on the rules it is part of.
create function public.my_media_count() returns integer
language sql stable security definer set search_path = ''
as $$ select count(*)::integer from public.media where owner_id = auth.uid() $$;
revoke execute on function public.my_media_count() from public, anon;
grant execute on function public.my_media_count() to authenticated;

create policy "media: read own" on public.media
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "media: add own (up to 300)" on public.media
  for insert to authenticated with check ((select auth.uid()) = owner_id and public.my_media_count() < 300);
create policy "media: update own" on public.media
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "media: delete own" on public.media
  for delete to authenticated using ((select auth.uid()) = owner_id);
create policy "media: two-step when needed" on public.media
  as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());

revoke all on public.media from anon, authenticated;
grant select, delete on public.media to authenticated;
grant insert (id, path, name, type, width, height, size) on public.media to authenticated;
-- Replacing a picture keeps its id and file, and updates its details.
grant update (name, type, width, height, size, created_at) on public.media to authenticated;
