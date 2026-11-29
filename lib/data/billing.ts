import type { Purchase } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { purchaseFromRow, type PurchaseRow } from "@/lib/data/rows";

// The doorway for purchases, from the database (Milestone 3.3). Empty until
// payments exist: only Phase 4's server, after Stripe confirms a payment,
// can add a purchase. Browsers can only read their own.

/** The customer's template purchases, newest first. */
export async function getPurchases(): Promise<Purchase[]> {
  const { data, error } = await createClient()
    .from("purchases")
    .select("id, template_id, website_id, amount_cents, purchased_at, invoice_number")
    .order("purchased_at", { ascending: false });
  if (error) throw new Error("We couldn't load your purchases just now.");
  return (data as PurchaseRow[]).map(purchaseFromRow);
}
