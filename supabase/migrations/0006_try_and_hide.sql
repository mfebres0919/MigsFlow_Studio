-- 0006: try any template on the practice website, and hide websites from
-- the My Websites list (both 2026-12-16).
--
-- Every account has one free practice website. "Try it in the editor" on a
-- template's page puts that template on it. Before this, the practice
-- website was always Fresh Start and customers can't change a website's
-- template themselves (they may only update its name, color and draft).
--
-- Run once in Supabase: SQL Editor, New query, paste this file, Run.

create function public.switch_practice_template(template text, content jsonb, color text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  site uuid;
begin
  if me is null then raise exception 'Not signed in' using errcode = '42501'; end if;
  if not public.mfa_ok() then raise exception 'Two-step verification needed' using errcode = '42501'; end if;
  if pg_column_size(content) > 1000000 then raise exception 'Too large' using errcode = '22023'; end if;

  -- Only the practice website, and only this person's. It starts over on the
  -- new template: fresh content, and back to unpublished (a copy published
  -- with the old template wouldn't match the new one).
  update public.websites
     set template_id = left(template, 64),
         draft = content,
         brand_color = left(coalesce(color, '#0b3cff'), 32),
         status = 'draft',
         published = null,
         published_at = null,
         has_unpublished_changes = false
   where owner_id = me and is_practice
  returning id into site;
  if site is null then raise exception 'No practice website' using errcode = 'P0002'; end if;

  insert into public.activity (owner_id, kind, message, website_id)
  values (me, 'created', 'Your practice website now uses a new template.', site);
  return site;
end;
$$;

revoke execute on function public.switch_practice_template(text, jsonb, text) from public, anon;
grant execute on function public.switch_practice_template(text, jsonb, text) to authenticated;

-- Hiding a website on the My Websites page (Miguelle, 2026-12-16), so a
-- long list is easier to look through. Hidden websites aren't deleted or
-- taken offline; "Show hidden" brings them back.
alter table public.websites add column hidden boolean not null default false;
grant update (hidden) on public.websites to authenticated;

-- Hiding isn't an edit: "Last edited" stays as it was when only "hidden" changes.
create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_table_name = 'websites' and (to_jsonb(new) - 'hidden' - 'updated_at') = (to_jsonb(old) - 'hidden' - 'updated_at') then
    return new;
  end if;
  new.updated_at = now();
  return new;
end;
$$;
