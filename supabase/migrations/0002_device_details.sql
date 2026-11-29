-- MigsFlow Studio: "Signed-in devices" in Account settings (2026-11-29).
--
-- HOW TO RUN IT: Supabase > SQL Editor > New query, paste this whole file, Run. Once.
-- (Run 0001_studio_tables.sql first; it already ran on 2026-11-29.)
--
-- In plain words: each browser on an account's list also keeps a short
-- description ("Chrome on Mac") and a rough place ("Houston, Texas"), so
-- Account settings can show them. People can remove ("forget") their own
-- entries; nobody can see or remove anyone else's.

alter table public.user_devices
  add column label text not null default '' check (char_length(label) <= 100),
  add column place text not null default '' check (char_length(place) <= 200);

-- Browsers may write these columns of their OWN rows (the rules from 0001 still apply).
grant insert (device_hash, label, place) on public.user_devices to authenticated;
grant update (last_seen, label, place) on public.user_devices to authenticated;

-- "Forget this device": remove one of your own entries.
create policy "devices: remove own" on public.user_devices
  for delete to authenticated using ((select auth.uid()) = owner_id);
grant delete on public.user_devices to authenticated;
