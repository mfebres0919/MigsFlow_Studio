// Automatic checks for the DATABASE's safety rules (Milestone 3.3). Run with: npm test
//
// It runs supabase/migrations/ in a small Postgres database that lives in
// memory (PGlite), with a stand-in for the parts Supabase provides (accounts,
// authenticator apps, "who is asking"), then tries things as different
// people and checks the database says yes or no as it should. Each check()
// line is one plain-English promise; a broken one fails npm test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const folder = new URL("../supabase/migrations/", import.meta.url);
const migration = readdirSync(folder).filter((f) => f.endsWith(".sql")).sort()
  .map((f) => readFileSync(new URL(f, folder), "utf8")).join("\n");

test("database safety rules", { timeout: 120000 }, async () => {
const db = new PGlite();
const failures = [];
const check = (ok, label) => { if (!ok) failures.push(label); };

// --- A stand-in for what Supabase provides -------------------------------
await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated;
  create schema auth; grant usage on schema auth to anon, authenticated;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}'::jsonb);
  create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid, status text);
  create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(auth.jwt() ->> 'sub', '')::uuid $$;
  -- Supabase gives these roles broad default rights on new public tables; imitate that.
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
  insert into auth.users values ('00000000-0000-0000-0000-00000000000a', '{"full_name":"Existing Person","business_name":"Old Biz"}');
`);

await db.exec(migration);
// (If the migration has an error, the line above throws and the test fails.)

const A = "aaaaaaaa-0000-0000-0000-000000000001";
const B = "bbbbbbbb-0000-0000-0000-000000000002";
const ADMIN = "cccccccc-0000-0000-0000-000000000003";
await db.exec(`
  insert into auth.users values ('${A}', '{"full_name":"Alice","business_name":"A Co"}'), ('${B}', '{"name":"Bob from Google"}'), ('${ADMIN}', '{}');
`);

async function as(user, claims, sql, params = []) {
  await db.exec("reset role");
  const jwt = user ? JSON.stringify({ sub: user, role: "authenticated", aal: "aal1", ...claims }) : "";
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [jwt]);
  await db.exec(`set role ${user ? "authenticated" : "anon"}`);
  try {
    return { rows: (await db.query(sql, params)).rows };
  } catch (error) {
    return { error: error.message };
  } finally {
    await db.exec("reset role");
  }
}

const profiles = (await db.query("select id, full_name, business_name from public.profiles order by full_name")).rows;
check(profiles.length === 4, "profiles made for existing and new accounts");
check(profiles.some((p) => p.full_name === "Bob from Google"), "Google name used when there's no full_name");

// Practice websites.
const make = (u) => as(u, {}, `select id, is_practice from public.create_practice_website('cleaning-fresh', 'Practice website', '{"site":{}}'::jsonb, '#123456')`);
let r = await make(A);
check(r.rows?.length === 1 && r.rows[0].is_practice, "A gets a practice website " + (r.error ?? ""));
const aSite = r.rows?.[0]?.id;
r = await make(A);
check(r.rows?.length === 0, "A's second call makes nothing (only once per account)");
r = await make(B);
const bSite = r.rows?.[0]?.id;
check(Boolean(bSite), "B gets their own practice website");
r = await as(null, {}, `select * from public.create_practice_website('x','y','{}'::jsonb,'#000')`);
check(Boolean(r.error), "signed-out visitors can't call it");

// Reading.
r = await as(A, {}, "select id from public.websites");
check(r.rows?.length === 1 && r.rows[0].id === aSite, "A sees only A's website");
r = await as(null, {}, "select id from public.websites");
check(Boolean(r.error) || r.rows.length === 0, "signed-out sees no websites");
r = await as(A, {}, "select id from public.profiles");
check(r.rows?.length === 1 && r.rows[0].id === A, "A sees only A's profile");
r = await as(A, {}, "select * from public.activity");
check(r.rows?.length === 1 && r.rows[0].kind === "created", "A sees A's 'practice ready' activity");

// Writing.
r = await as(A, {}, `update public.websites set draft = '{"site":{"x":1}}'::jsonb, name = 'Mine' where id = $1 returning id`, [aSite]);
check(r.rows?.length === 1, "A can save A's draft");
r = await as(A, {}, `update public.websites set name = 'Hacked' where id = $1 returning id`, [bSite]);
check(!r.error && r.rows.length === 0, "A can't change B's website (no rows touched)");
r = await as(A, {}, `update public.websites set status = 'published' where id = $1`, [aSite]);
check(Boolean(r.error), "A can't set 'published' directly (only through the function)");
r = await as(A, {}, `update public.websites set owner_id = $2 where id = $1`, [aSite, B]);
check(Boolean(r.error), "A can't hand a website to someone else");
r = await as(A, {}, `insert into public.websites (owner_id, template_id, name, address, draft) values ($1,'x','free','x','{}'::jsonb)`, [A]);
check(Boolean(r.error), "A can't create websites directly");
r = await as(A, {}, `delete from public.websites where id = $1`, [aSite]);
check(Boolean(r.error), "A can't delete websites");
r = await as(A, {}, `insert into public.purchases (owner_id, template_id, amount_cents, invoice_number) values ($1,'x',0,'INV-1')`, [A]);
check(Boolean(r.error), "A can't add purchases (only the server, Phase 4)");
r = await as(A, {}, `update public.profiles set practice_created = false where id = $1`, [A]);
check(Boolean(r.error), "A can't reset practice_created to get another site");
r = await as(A, {}, `update public.profiles set business_phone = '555' where id = $1 returning id`, [A]);
check(r.rows?.length === 1, "A can update A's business phone");
r = await as(A, {}, `insert into public.activity (kind, message, website_id) values ('edited','x',$1)`, [bSite]);
check(Boolean(r.error), "A can't add activity about B's website");
r = await as(A, {}, `insert into public.activity (kind, message, website_id) values ('edited','You edited Mine.',$1) returning id`, [aSite]);
check(r.rows?.length === 1, "A can add activity about A's website");

// Publishing and domains.
r = await as(A, {}, `select status, published is not null as has from public.publish_website($1)`, [aSite]);
check(r.rows?.[0]?.status === "published" && r.rows[0].has, "A can publish A's website (simulated)");
r = await as(A, {}, `select * from public.publish_website($1)`, [bSite]);
check(Boolean(r.error), "A can't publish B's website");
r = await as(A, {}, "select count(*)::int as n from public.deployments");
check(r.rows?.[0]?.n === 1, "the publish is in A's history");
r = await as(B, {}, "select count(*)::int as n from public.deployments");
check(r.rows?.[0]?.n === 0, "B doesn't see A's history");
r = await as(A, {}, `select domain_status from public.set_custom_domain($1, 'Example.com ')`, [aSite]);
check(r.rows?.[0]?.domain_status === "pending", "A can add a domain (cleaned, pending)");
r = await as(A, {}, `select * from public.set_custom_domain($1, 'not a domain')`, [aSite]);
check(Boolean(r.error), "a made-up domain is refused");
r = await as(A, {}, `select * from public.set_custom_domain($1, 'b.com')`, [bSite]);
check(!r.error && r.rows.length === 0, "A can't set B's domain");

// Two-step rules.
await db.query(`insert into auth.mfa_factors (user_id, status) values ($1, 'verified')`, [A]);
r = await as(A, { aal: "aal1" }, "select id from public.websites");
check(r.rows?.length === 0, "A with an app, one step only: sees nothing");
r = await as(A, { aal: "aal1" }, `select * from public.publish_website($1)`, [aSite]);
check(Boolean(r.error), "A with an app, one step only: can't publish");
r = await as(A, { aal: "aal2" }, "select id from public.websites");
check(r.rows?.length === 1, "A with an app, after the code: sees A's website");
r = await as(ADMIN, { aal: "aal1", app_metadata: { role: "admin" } }, "select id from public.profiles");
check(r.rows?.length === 0, "admin without two-step: sees nothing");
r = await as(ADMIN, { aal: "aal2", app_metadata: { role: "admin" } }, "select id from public.profiles");
check(r.rows?.length === 1 && r.rows[0].id === ADMIN, "admin with two-step: sees only their own profile (no admin powers yet)");
r = await as(A, { aal: "aal2", user_metadata: { role: "admin" } }, "select id from public.profiles");
check(r.rows?.length === 1 && r.rows[0].id === A, "user_metadata can't make someone admin (only app_metadata counts)");

// Devices (first step, before two-step).
const hash = "x".repeat(43);
r = await as(A, { aal: "aal1" }, `insert into public.user_devices (device_hash) values ($1) returning owner_id`, [hash]);
check(r.rows?.[0]?.owner_id === A, "devices can be recorded at the first step");
r = await as(B, {}, "select * from public.user_devices");
check(r.rows?.length === 0, "B can't see A's devices");

assert.deepEqual(failures, [], "these database promises were broken");
await db.close();
});
