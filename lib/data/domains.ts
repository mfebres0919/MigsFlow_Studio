import type { Website } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { websiteFromRow, type WebsiteRow } from "@/lib/data/rows";

// The doorway for custom domains. SIMULATED: no real domain is looked up and
// no DNS is checked. Since Milestone 3.3 the changes are saved in the
// database through its own functions (set_custom_domain and friends), which
// check the domain's shape and that the website is yours. Phase 5 replaces
// the "check" with a real one through the hosting provider.

async function call(fn: string, args: Record<string, unknown>, what: string): Promise<Website> {
  const { data, error } = await createClient().rpc(fn, args);
  const row = (data as WebsiteRow[] | null)?.[0];
  if (error?.code === "22023") throw new Error("That does not look like a domain. It should look like yourbusiness.com.");
  if (error || !row) throw new Error(`We couldn't ${what} just now. Try again.`);
  return websiteFromRow(row);
}

/** Adds the customer's own domain to a website. It starts as "pending" until its DNS is checked. */
export function addCustomDomain(websiteId: string, domain: string): Promise<Website> {
  return call("set_custom_domain", { website: websiteId, domain }, "add this domain");
}

/** SIMULATED. Pretends to check the domain's DNS records and always finds them correct. */
export function checkCustomDomain(websiteId: string): Promise<Website> {
  return call("check_custom_domain", { website: websiteId }, "check this domain");
}

/** Disconnects the customer's own domain. The website keeps its free address. */
export function removeCustomDomain(websiteId: string): Promise<Website> {
  return call("remove_custom_domain", { website: websiteId }, "remove this domain");
}
