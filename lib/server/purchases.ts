import "server-only"; // stops the build if a browser-side file ever imports this one
import type Stripe from "stripe";
import { getTemplate } from "@/lib/data/templates";
import { stripe } from "@/lib/server/stripe";
import { supabaseAdmin } from "@/lib/server/supabase-admin";
import { getTemplateDefinition } from "@/templates/registry";

// Turning a Stripe payment into a template purchase (Phase 4, 2026-12-14).
//
// The rule: a template is only ever handed over after STUDIO'S SERVER has
// asked Stripe itself, with the secret key, "was this paid, and by whom?".
// Nothing the browser says (the address it comes back to, a form value)
// is trusted. The same function will be used by Stripe's payment
// notifications (the "webhook", next milestone), so a customer who closes
// the tab before coming back still gets their template.

/** What a finished checkout looks like, as far as the pages need. */
export type CheckoutResult =
  | {
      status: "paid";
      websiteId: string;
      templateId: string;
      templateName: string;
      amountCents: number;
      /** The same number the Billing page shows (made in fulfill_purchase). */
      receiptNumber: string;
      paidAt: string;
    }
  | { status: "unpaid" }
  | { status: "not-found" };

const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{10,200}$/;

/**
 * Checks a checkout with Stripe and, if it was paid by this customer, makes
 * their website (only once, however often it's called).
 */
export async function completeCheckout(sessionId: string, customerId: string): Promise<CheckoutResult> {
  if (!SESSION_ID.test(sessionId)) return { status: "not-found" };

  let session: Stripe.Checkout.Session;
  try {
    session = await stripe().checkout.sessions.retrieve(sessionId);
  } catch {
    return { status: "not-found" };
  }

  // Someone else's checkout, or not one of Studio's template purchases.
  if (session.client_reference_id !== customerId || session.metadata?.kind !== "template") return { status: "not-found" };
  if (session.status !== "complete" || session.payment_status !== "paid") return { status: "unpaid" };

  const { websiteId, template } = await fulfillSession(session);
  return {
    status: "paid",
    websiteId,
    templateId: template.id,
    templateName: template.name,
    amountCents: session.amount_total ?? template.priceCents,
    receiptNumber: `MF-${session.id.slice(-12).toUpperCase()}`,
    paidAt: new Date(session.created * 1000).toISOString(),
  };
}

/**
 * Hands over a PAID template checkout: makes the website, records the
 * purchase and the activity line. Used by the thank-you page (after its own
 * checks) and by Stripe's notification (app/api/stripe/webhook/route.ts).
 * Safe to call any number of times: one payment, one website.
 */
export async function fulfillSession(session: Stripe.Checkout.Session) {
  const customerId = session.client_reference_id;
  if (!customerId) throw new UnusableCheckout(`Checkout ${session.id} has no Studio account on it.`);
  const templateId = session.metadata?.template_id ?? "";
  const template = await getTemplate(templateId);
  const definition = getTemplateDefinition(templateId);
  if (!template || !definition) throw new UnusableCheckout(`Paid checkout ${session.id} names an unknown template "${templateId}".`);

  const content = structuredClone(definition.starterContent);
  const brand = (content.site as { brand?: { color?: unknown } }).brand;
  const { data, error } = await supabaseAdmin().rpc("fulfill_purchase", {
    p_buyer: customerId,
    p_template: template.id,
    p_template_name: template.name,
    p_session: session.id,
    p_amount: session.amount_total ?? template.priceCents,
    p_content: content,
    p_color: typeof brand?.color === "string" ? brand.color : "#0b3cff",
  });
  if (error || typeof data !== "string") throw new Error(`Saving the purchase for ${session.id} failed: ${error?.message ?? "no website"}`);
  return { websiteId: data, template };
}

/**
 * A paid checkout that can never be handed over automatically (no account on
 * it, or a template that no longer exists). The webhook logs these instead
 * of asking Stripe to retry, because retrying won't fix them.
 */
export class UnusableCheckout extends Error {}
