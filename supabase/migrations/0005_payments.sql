-- Phase 4.1: buying a template with Stripe (2026-12-14).
--
-- After Stripe confirms a payment, Studio's SERVER (never a browser) calls
-- fulfill_purchase() with Supabase's secret key. In one step it:
--   1. makes the customer's new website from the template's starter content,
--   2. records the purchase (Billing page),
--   3. adds "You bought …" to Recent activity.
-- It is safe to call more than once for the same payment: the Stripe
-- checkout id is stored, and a second call just returns the same website.
-- Browsers can't call it at all (only the "service_role" key can).

alter table public.purchases add column stripe_session_id text unique
  check (stripe_session_id is null or char_length(stripe_session_id) <= 255);

create function public.fulfill_purchase(
  p_buyer uuid,
  p_template text,
  p_template_name text,
  p_session text,
  p_amount integer,
  p_content jsonb,
  p_color text
) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  site uuid;
begin
  if p_buyer is null or coalesce(p_session, '') = '' or coalesce(p_template, '') = '' then
    raise exception 'Missing details' using errcode = '22023';
  end if;
  if p_amount is null or p_amount < 0 then raise exception 'Bad amount' using errcode = '22023'; end if;
  if pg_column_size(p_content) > 1000000 then raise exception 'Too large' using errcode = '22023'; end if;

  -- Two calls for the same payment at the same moment wait for each other here.
  perform pg_advisory_xact_lock(hashtext(p_session));

  select p.website_id into site from public.purchases p where p.stripe_session_id = p_session;
  if found then return site; end if;

  insert into public.websites (owner_id, template_id, name, address, brand_color, draft)
  values (
    p_buyer,
    left(p_template, 64),
    left(coalesce(nullif(trim(p_template_name), ''), 'My website'), 200),
    'site-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10) || '.studio.example',
    left(coalesce(p_color, '#0b3cff'), 32),
    p_content
  )
  returning id into site;

  insert into public.purchases (owner_id, template_id, website_id, amount_cents, invoice_number, stripe_session_id)
  values (p_buyer, left(p_template, 64), site, p_amount, 'MF-' || upper(right(p_session, 12)), p_session);

  insert into public.activity (owner_id, kind, message, website_id)
  values (
    p_buyer,
    'purchased',
    left('You bought the ' || coalesce(nullif(trim(p_template_name), ''), 'website') || ' template. Your new website is ready to edit.', 300),
    site
  );

  return site;
end;
$$;

revoke all on function public.fulfill_purchase(uuid, text, text, text, integer, jsonb, text) from public, anon, authenticated;
grant execute on function public.fulfill_purchase(uuid, text, text, text, integer, jsonb, text) to service_role;
