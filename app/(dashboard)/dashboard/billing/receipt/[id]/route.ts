import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/server/stripe";

// "/dashboard/billing/receipt/<purchase id>": opens Stripe's official
// receipt for one of the customer's own purchases (2026-12-14). The
// "View receipt" link on the Billing page points here.
//
// The purchase is read AS the signed-in person, so the database's "own rows
// only" rule decides: someone else's purchase id finds nothing and gets 404.
// Only then does the server ask Stripe for that payment's receipt address
// and send the browser there.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const notFound = () => new NextResponse("Receipt not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });

export async function GET(_request: Request, { params }: RouteContext<"/dashboard/billing/receipt/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) return notFound();

  const supabase = await createClient();
  const { data: purchase } = await supabase.from("purchases").select("stripe_session_id").eq("id", id).maybeSingle();
  const sessionId = purchase?.stripe_session_id as string | null | undefined;
  if (!sessionId) return notFound();

  let receipt: string | null = null;
  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId, { expand: ["payment_intent.latest_charge"] });
    const intent = session.payment_intent;
    const charge = intent && typeof intent !== "string" ? intent.latest_charge : null;
    receipt = charge && typeof charge !== "string" ? charge.receipt_url : null;
  } catch (error) {
    console.error("Receipt lookup failed:", error instanceof Error ? error.message : error);
  }
  if (!receipt) return notFound();

  return NextResponse.redirect(receipt, { status: 303, headers: { "Cache-Control": "private, no-store" } });
}
