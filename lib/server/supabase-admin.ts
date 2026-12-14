import "server-only"; // stops the build if a browser-side file ever imports this one
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/supabase/config";

// Supabase with the SECRET key (Phase 4, 2026-12-14). It skips the "own rows
// only" rules, so it is used for one thing only: after Stripe confirms a
// payment, calling fulfill_purchase() (supabase/migrations/0005_payments.sql),
// which browsers are not allowed to call.
//   SUPABASE_SECRET_KEY  from Supabase > Project Settings > API Keys >
//                        Secret keys ("sb_secret_…"). SECRET: whoever has it
//                        can read and change every account's data.
export function supabaseAdmin() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY is not set (.env.local, or Netlify's environment variables).");
  return createClient(supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
