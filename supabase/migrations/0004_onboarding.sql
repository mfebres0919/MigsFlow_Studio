-- MigsFlow Studio: onboarding (Phase 3, Milestone 3.5).
--
-- HOW TO RUN IT: Supabase > SQL Editor > New query, paste this whole file, Run. Once.
-- (After 0001, 0002 and 0003.)
--
-- In plain words: the account remembers when its person finished (or
-- skipped) the dashboard tour, so it isn't shown again, on any computer.
-- People can set or clear only their own (the rules from 0001 still apply).

alter table public.profiles add column tour_done_at timestamptz;
grant update (tour_done_at) on public.profiles to authenticated;
