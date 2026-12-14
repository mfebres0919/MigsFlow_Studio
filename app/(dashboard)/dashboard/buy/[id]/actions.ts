"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/data/customer";
import { getTemplate } from "@/lib/data/templates";
import { site } from "@/lib/site";
import { stripe } from "@/lib/server/stripe";
import { getTemplateDefinition } from "@/templates/registry";

// "Continue to secure payment" (Phase 4, 2026-12-14): asks Stripe for a
// checkout page for this template and sends the customer there.
//
// The price comes from Studio's own list (lib/mock/templates.ts), never from
// the form, so nobody can change what they pay. The signed-in person's id
// goes with it (client_reference_id), so the purchase can only ever be
// handed to them (lib/server/purchases.ts checks this when they come back).

export type CheckoutState = { error?: string };

export async function startCheckout(_previous: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const customer = await getCurrentCustomer();
  const templateId = String(formData.get("templateId") ?? "");
  const template = await getTemplate(templateId);
  if (!template || !getTemplateDefinition(templateId)) return { error: "This template isn't for sale." };

  // Where Stripe sends the customer back to: this same site (localhost while
  // developing, the Netlify address online).
  const requestHeaders = await headers();
  const origin = requestHeaders.get("origin") ?? site.url;

  let url: string | null = null;
  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: template.priceCents,
            product_data: {
              name: `${template.name} website template`,
              description: "Studio Essential: a one-page website template, paid once, yours to edit in MigsFlow Studio.",
            },
          },
        },
      ],
      client_reference_id: customer.id,
      customer_email: customer.email || undefined,
      metadata: { kind: "template", template_id: template.id, customer_id: customer.id },
      payment_intent_data: { metadata: { kind: "template", template_id: template.id, customer_id: customer.id } },
      success_url: `${origin}/dashboard/buy/complete?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/dashboard/buy/${template.id}?cancelled=1`,
    });
    url = session.url;
  } catch (error) {
    console.error("Stripe checkout failed:", error instanceof Error ? error.message : error);
  }

  if (!url) return { error: "We couldn't open the payment page just now. Please try again in a minute." };
  // Outside the try: redirect() works by throwing, and catch would swallow it.
  redirect(url);
}
