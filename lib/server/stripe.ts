import "server-only"; // stops the build if a browser-side file ever imports this one
import Stripe from "stripe";

// Stripe, the payment service (Phase 4, 2026-12-14). Only the server talks
// to it, with one private setting (.env.local on your computer, Netlify's
// environment variables online):
//   STRIPE_SECRET_KEY  from Stripe > Developers > API keys. SECRET: whoever
//                      has it can take payments and refunds as MigsFlow.
//                      "sk_test_…" while testing (no real money moves),
//                      "sk_live_…" once real cards are accepted.

let client: Stripe | null = null;

/** The Stripe connection, made on first use. */
export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set (.env.local, or Netlify's environment variables).");
  client ??= new Stripe(key);
  return client;
}

/** True while the test key is in use: pages then say "Test mode". */
export function stripeTestMode(): boolean {
  return !process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_");
}
