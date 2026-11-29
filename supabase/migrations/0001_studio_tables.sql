-- MigsFlow Studio: the database tables and their safety rules (Phase 3, Milestone 3.3).
--
-- HOW TO RUN IT: Supabase > SQL Editor > New query, paste this whole file, Run.
-- Run it once. (Running it again stops at the first "already exists" and changes nothing.)
--
-- In plain words, what this sets up:
--   profiles      each person's name and business details
--   websites      each person's websites (the practice one to start with)
--   activity      the "Recent activity" list on the Overview
--   deployments   each time a website was published
--   purchases     template purchases (empty until payments, Phase 4)
--   user_devices  the browsers each account has signed in from (for the
--                 "New sign-in" email); only fingerprints are stored
--
-- The safety rules ("Row Level Security", RLS) are the real lock on the data.
-- Every table has them switched on, and they say:
--   1. You can only ever see and change your OWN rows. Nobody, signed in or
--      not, can read anyone else's.
--   2. If you've turned on two-step verification, you get nothing until
--      you've typed the app's code in this sign-in.
--   3. The admin gets nothing without two-step verification, ever.
--   4. Some things only the server may do (prices, purchases, publishing):
--      browsers can't write those columns or tables at all.

-- ---------------------------------------------------------------------------
-- Helper: "has this sign-in done two-step verification where it's needed?"
-- security definer: it may look at Supabase's own list of authenticator apps
-- (auth.mfa_factors), which ordinary sign-ins can't read.
-- ---------------------------------------------------------------------------
create function public.mfa_ok() returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
    or (
      -- Not the admin, and no authenticator app set up: one step is enough.
      coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin'
      and not exists (
        select 1 from auth.mfa_factors f
        where f.user_id = auth.uid() and f.status = 'verified'
      )
    );
$$;
revoke execute on function public.mfa_ok() from public, anon;
grant execute on function public.mfa_ok() to authenticated;

-- Keeps "updated_at" honest: set by the database on every change, not by the browser.
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 200),
  business_name text not null default '' check (char_length(business_name) <= 200),
  business_phone text not null default '' check (char_length(business_phone) <= 40),
  -- True once the account's practice website has been made, so it's only ever made once.
  practice_created boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

create policy "profiles: read own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles: two-step when needed" on public.profiles
  as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());

-- Browsers may change only these three columns, and never add or delete profiles.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, business_name, business_phone) on public.profiles to authenticated;

-- A profile is made automatically for every new account, from what they
-- typed on Create account (or their name from Google).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, business_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), 200),
    left(coalesce(new.raw_user_meta_data ->> 'business_name', ''), 200)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts that already exist (yours) get a profile now.
insert into public.profiles (id, full_name, business_name)
select
  u.id,
  left(coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''), 200),
  left(coalesce(u.raw_user_meta_data ->> 'business_name', ''), 200)
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- websites
-- ---------------------------------------------------------------------------
create table public.websites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  template_id text not null check (char_length(template_id) between 1 and 64),
  name text not null check (char_length(name) between 1 and 200),
  is_practice boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'published')),
  has_unpublished_changes boolean not null default false,
  address text not null,
  custom_domain text check (char_length(custom_domain) <= 253),
  domain_status text not null default 'none' check (domain_status in ('none', 'pending', 'connected')),
  brand_color text not null default '#0b3cff' check (char_length(brand_color) <= 32),
  -- The website's content. About 1 MB at most, so nobody can fill the database.
  draft jsonb not null check (pg_column_size(draft) <= 1000000),
  published jsonb check (published is null or pg_column_size(published) <= 1000000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index websites_owner on public.websites (owner_id);
alter table public.websites enable row level security;
create trigger websites_touch before update on public.websites
  for each row execute function public.touch_updated_at();

create policy "websites: read own" on public.websites
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "websites: update own" on public.websites
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "websites: two-step when needed" on public.websites
  as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());

-- Browsers may save their edits (the draft, name and color) and nothing else.
-- Publishing and domains go through the functions further down; new
-- websites come from purchases (Phase 4) or the practice-website function.
revoke all on public.websites from anon, authenticated;
grant select on public.websites to authenticated;
grant update (name, brand_color, draft, has_unpublished_changes) on public.websites to authenticated;

-- ---------------------------------------------------------------------------
-- activity ("Recent activity")
-- ---------------------------------------------------------------------------
create table public.activity (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('edited', 'published', 'media', 'created', 'purchased')),
  message text not null check (char_length(message) between 1 and 300),
  website_id uuid references public.websites (id) on delete set null,
  at timestamptz not null default now()
);
create index activity_owner_at on public.activity (owner_id, at desc);
alter table public.activity enable row level security;

create policy "activity: read own" on public.activity
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "activity: add own" on public.activity
  for insert to authenticated with check (
    (select auth.uid()) = owner_id
    -- A line about a website must be about one of YOUR websites.
    and (website_id is null or exists (
      select 1 from public.websites w where w.id = website_id and w.owner_id = (select auth.uid())
    ))
  );
create policy "activity: update own" on public.activity
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "activity: two-step when needed" on public.activity
  as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());

revoke all on public.activity from anon, authenticated;
grant select on public.activity to authenticated;
grant insert (kind, message, website_id) on public.activity to authenticated;
grant update (message, at) on public.activity to authenticated;

-- ---------------------------------------------------------------------------
-- deployments (publish history): written only by publish_website() below
-- ---------------------------------------------------------------------------
create table public.deployments (
  id uuid primary key default gen_random_uuid(),
  website_id uuid not null references public.websites (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default now(),
  status text not null check (status in ('success', 'failed'))
);
create index deployments_owner_at on public.deployments (owner_id, at desc);
alter table public.deployments enable row level security;

create policy "deployments: read own" on public.deployments
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "deployments: two-step when needed" on public.deployments
  as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());

revoke all on public.deployments from anon, authenticated;
grant select on public.deployments to authenticated;

-- ---------------------------------------------------------------------------
-- purchases: read-only for browsers. Phase 4's server (after Stripe confirms
-- a payment) is the only thing that will ever add rows.
-- ---------------------------------------------------------------------------
create table public.purchases (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  template_id text not null,
  website_id uuid references public.websites (id) on delete set null,
  amount_cents integer not null check (amount_cents >= 0),
  purchased_at timestamptz not null default now(),
  invoice_number text not null unique
);
create index purchases_owner on public.purchases (owner_id, purchased_at desc);
alter table public.purchases enable row level security;

create policy "purchases: read own" on public.purchases
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "purchases: two-step when needed" on public.purchases
  as restrictive for all to authenticated using (public.mfa_ok()) with check (public.mfa_ok());

revoke all on public.purchases from anon, authenticated;
grant select on public.purchases to authenticated;

-- ---------------------------------------------------------------------------
-- user_devices: the "New sign-in" email's list of known browsers.
-- Used at the FIRST step of signing in, before two-step, so no two-step rule
-- here (it holds only fingerprints, nothing about the person).
-- ---------------------------------------------------------------------------
create table public.user_devices (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  device_hash text not null check (char_length(device_hash) between 20 and 100),
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (owner_id, device_hash)
);
alter table public.user_devices enable row level security;

create policy "devices: read own" on public.user_devices
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "devices: add own" on public.user_devices
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "devices: update own" on public.user_devices
  for update to authenticated
  using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);

revoke all on public.user_devices from anon, authenticated;
grant select on public.user_devices to authenticated;
grant insert (device_hash) on public.user_devices to authenticated;
grant update (last_seen) on public.user_devices to authenticated;

-- ---------------------------------------------------------------------------
-- Functions the browser may call for things it can't do directly.
-- Each checks who is asking and only touches that person's own website.
-- ---------------------------------------------------------------------------

-- The practice website: made once per account, the first time the dashboard
-- finds no websites. The browser sends the template's starter content.
create function public.create_practice_website(template text, site_name text, content jsonb, color text)
returns setof public.websites
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  made boolean;
begin
  if me is null then raise exception 'Not signed in' using errcode = '42501'; end if;
  if not public.mfa_ok() then raise exception 'Two-step verification needed' using errcode = '42501'; end if;
  if pg_column_size(content) > 1000000 then raise exception 'Too large' using errcode = '22023'; end if;

  -- Lock this person's profile row while checking, so two tabs can't both make one.
  select practice_created into made from public.profiles where id = me for update;
  if made is null then
    insert into public.profiles (id) values (me) on conflict (id) do nothing;
    made := false;
  end if;
  if made then return; end if;

  return query
  insert into public.websites (owner_id, template_id, name, is_practice, address, brand_color, draft)
  values (
    me,
    left(template, 64),
    left(coalesce(nullif(trim(site_name), ''), 'Practice website'), 200),
    true,
    'practice-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10) || '.studio.example',
    left(coalesce(color, '#0b3cff'), 32),
    content
  )
  returning *;

  update public.profiles set practice_created = true where id = me;
  insert into public.activity (owner_id, kind, message, website_id)
  select me, 'created', 'Your practice website is ready to edit.', w.id
  from public.websites w where w.owner_id = me and w.is_practice
  order by w.created_at desc limit 1;
end;
$$;

-- SIMULATED publishing (nothing goes online until Phase 5): copies the draft
-- to the published copy and records it in the publish history.
create function public.publish_website(website uuid)
returns setof public.websites
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null or not public.mfa_ok() then raise exception 'Not allowed' using errcode = '42501'; end if;
  if not exists (select 1 from public.websites where id = website and owner_id = me) then
    raise exception 'Website not found' using errcode = 'P0002';
  end if;
  insert into public.deployments (website_id, owner_id, status) values (website, me, 'success');
  return query
  update public.websites
     set published = draft, status = 'published', has_unpublished_changes = false, published_at = now()
   where id = website and owner_id = me
  returning *;
end;
$$;

-- SIMULATED domains (no DNS is checked until Phase 5).
create function public.set_custom_domain(website uuid, domain text)
returns setof public.websites
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  clean text := lower(trim(coalesce(domain, '')));
begin
  if me is null or not public.mfa_ok() then raise exception 'Not allowed' using errcode = '42501'; end if;
  if clean !~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$' or char_length(clean) > 253 then
    raise exception 'That is not a domain' using errcode = '22023';
  end if;
  return query
  update public.websites set custom_domain = clean, domain_status = 'pending'
   where id = website and owner_id = me returning *;
end;
$$;

create function public.check_custom_domain(website uuid)
returns setof public.websites
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null or not public.mfa_ok() then raise exception 'Not allowed' using errcode = '42501'; end if;
  -- SIMULATED: pretends the DNS records are right. Phase 5 really checks.
  return query
  update public.websites set domain_status = 'connected'
   where id = website and owner_id = me and custom_domain is not null returning *;
end;
$$;

create function public.remove_custom_domain(website uuid)
returns setof public.websites
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null or not public.mfa_ok() then raise exception 'Not allowed' using errcode = '42501'; end if;
  return query
  update public.websites set custom_domain = null, domain_status = 'none'
   where id = website and owner_id = me returning *;
end;
$$;

-- Only signed-in people may call these; signed-out visitors can't.
revoke execute on function
  public.create_practice_website(text, text, jsonb, text),
  public.publish_website(uuid),
  public.set_custom_domain(uuid, text),
  public.check_custom_domain(uuid),
  public.remove_custom_domain(uuid),
  public.handle_new_user(),
  public.touch_updated_at()
from public, anon;
grant execute on function
  public.create_practice_website(text, text, jsonb, text),
  public.publish_website(uuid),
  public.set_custom_domain(uuid, text),
  public.check_custom_domain(uuid),
  public.remove_custom_domain(uuid)
to authenticated;
