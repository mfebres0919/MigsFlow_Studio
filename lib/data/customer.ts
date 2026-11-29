import { redirect } from "next/navigation";
import type { Customer } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

// The doorway for customer data (see lib/data/README.md).
//
// Since Phase 3 (Milestone 3.1) it answers with the person who is really
// signed in, read from their Supabase sign-in. Their name and business come
// from what they typed on Create account (or from Google). The business
// phone is empty until Milestone 3.3 adds the profiles table that stores it.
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

  const details = (claims.user_metadata ?? {}) as Record<string, unknown>;
  const email = typeof claims.email === "string" ? claims.email : "";
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  return {
    id: claims.sub,
    // Create account saves "full_name"; Google sends "full_name" or "name".
    name: text(details.full_name) || text(details.name) || email.split("@")[0],
    email,
    businessName: text(details.business_name),
    businessPhone: "",
  };
}
