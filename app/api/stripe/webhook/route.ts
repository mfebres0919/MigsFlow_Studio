import type Stripe from "stripe";
import { fulfillSession, UnusableCheckout } from "@/lib/server/purchases";
import { stripe } from "@/lib/server/stripe";

// "/api/stripe/webhook": Stripe's payment notifications (Phase 4.2, 2026-12-14).
//
// When a checkout is paid, Stripe itself sends a message here, whether or
// not the customer ever comes back to the thank-you page (closed tab, lost
// connection, phone died). Studio then hands over the template, exactly as
// the thank-you page does. Whichever arrives first makes the website; the
// other finds it already made (fulfill_purchase is safe to repeat).
//
// Anyone can send a message to this address, so every message must carry
// Stripe's signature, made with a secret only Stripe and Studio know:
//   STRIPE_WEBHOOK_SECRET  "whsec_…", from Stripe > Developers > Webhooks >
//                          this endpoint > Signing secret. SECRET, server only.
// A message without a valid signature is refused before anything is read.
//
// Answers: 200 = handled (or not for us), 400 = not from Stripe,
// 500 = something failed on our side, so Stripe tries again later (it keeps
// trying for up to 3 days).

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set (.env.local, or Netlify's environment variables).");
    return new Response("Not set up", { status: 500 });
  }

  // The signature is checked against the exact text Stripe sent, so the body
  // is read as plain text, not parsed first.
  const body = await request.text();
  const signature = request.headers.get("stripe-signature") ?? "";

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, signature, secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  // Card payments are "paid" at checkout.session.completed. Bank payments
  // (if ever turned on) finish later, with async_payment_succeeded.
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return new Response("Ignored", { status: 200 });
  }

  const session = event.data.object;
  if (session.metadata?.kind !== "template" || session.payment_status !== "paid") {
    return new Response("Nothing to hand over", { status: 200 });
  }

  try {
    await fulfillSession(session);
  } catch (error) {
    if (error instanceof UnusableCheckout) {
      // Retrying can't fix it: log it for Miguelle and tell Stripe to stop.
      console.error("Paid checkout needs a person:", error.message);
      return new Response("Logged", { status: 200 });
    }
    console.error("Stripe webhook failed, Stripe will retry:", error instanceof Error ? error.message : error);
    return new Response("Try again", { status: 500 });
  }

  return new Response("OK", { status: 200 });
}
