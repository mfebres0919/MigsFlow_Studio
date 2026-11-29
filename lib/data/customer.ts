import { redirect } from "next/navigation";
import type { Customer } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

// The doorway for customer data (see lib/data/README.md), on the server.
//
// Since Milestone 3.3 the name and business details come from the person's
// row in the "profiles" table (made automatically when they create their
// account; editable in Account settings). Their email comes from their
// sign-in. If the profile can't be read (for example the admin before
// two-step is set up, when the database answers nothing), it falls back to
// what was typed on Create account.
//
// It reads the visitor's cookies, so any page that calls it must show it
// inside a <Suspense> boundary (see the Overview and Settings pages).
export async function getCurrentCustomer(): Promise<Customer> {
  const supabase = await createClient();
  // getClaims() checks the sign-in pass's signature, so it can't be faked.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  // proxy.ts already sends signed-out visitors to Log in; this is the backup.
  if (!claims) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, business_name, business_phone, tour_done_at")
    .eq("id", claims.sub)
    .maybeSingle();

  const details = (claims.user_metadata ?? {}) as Record<string, unknown>;
  const email = typeof claims.email === "string" ? claims.email : "";
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  // app_metadata can only be changed by Supabase itself (or Miguelle in its
  // dashboard), never by the person, so it's safe to read the role from it.
  const role = (claims.app_metadata as Record<string, unknown> | undefined)?.role;

  return {
    id: claims.sub,
    name: text(profile?.full_name) || text(details.full_name) || text(details.name) || email.split("@")[0],
    email,
    businessName: text(profile?.business_name) || text(details.business_name),
    businessPhone: text(profile?.business_phone),
    isAdmin: role === "admin",
    // No profile to read (for example the admin before two-step): don't show the tour.
    tourDone: profile ? Boolean(profile.tour_done_at) : true,
  };
}
