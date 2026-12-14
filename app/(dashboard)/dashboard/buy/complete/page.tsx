import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import ThankYou from "@/components/dashboard/ThankYou";
import Button from "@/components/ui/Button";
import LoadingState from "@/components/ui/LoadingState";
import { getCurrentCustomer } from "@/lib/data/customer";
import { completeCheckout, type CheckoutResult } from "@/lib/server/purchases";
import { stripeTestMode } from "@/lib/server/stripe";

// "/dashboard/buy/complete?session_id=…": where Stripe sends the customer
// after paying (Phase 4, 2026-12-14). The server checks the payment with
// Stripe and, if it's theirs and paid, makes their website. Reloading this
// page is safe: the same payment never makes a second website.
export const metadata: Metadata = { title: "Thank you" };

export default function CompletePage({ searchParams }: PageProps<"/dashboard/buy/complete">) {
  return (
    <Suspense fallback={<LoadingState label="Confirming your payment" />}>
      <Result searchParams={searchParams} />
    </Suspense>
  );
}

async function Result({ searchParams }: Pick<PageProps<"/dashboard/buy/complete">, "searchParams">) {
  const { session_id } = await searchParams;
  const customer = await getCurrentCustomer();

  let result: CheckoutResult | "failed";
  try {
    result = await completeCheckout(typeof session_id === "string" ? session_id : "", customer.id);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    result = "failed";
  }

  if (result !== "failed" && result.status === "not-found") notFound();

  if (result === "failed") {
    return (
      <Panel icon={TriangleAlert} tone="danger" title="Your payment went through, but your website isn't ready yet">
        <p>
          Something went wrong on our side while setting it up. You won&apos;t be charged twice. Send us a message and
          we&apos;ll sort it out within 24 to 48 business hours.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href="/contact">Contact us</Button>
          <Button href="/dashboard" variant="secondary">
            Back to the dashboard
          </Button>
        </div>
      </Panel>
    );
  }

  if (result.status === "unpaid") {
    return (
      <Panel icon={Clock} tone="info" title="Your payment isn't finished yet">
        <p>Stripe hasn&apos;t confirmed this payment. If you closed the payment page early, nothing was charged.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href="/templates">Browse templates</Button>
          <Button href="/dashboard/billing" variant="secondary">
            Check Billing
          </Button>
        </div>
      </Panel>
    );
  }

  return <ThankYou result={result} email={customer.email} testMode={stripeTestMode()} />;
}

const tones = {
  success: "bg-success text-white",
  info: "bg-accent text-white",
  danger: "bg-danger/10 text-danger",
};

function Panel({
  icon: Icon,
  tone,
  title,
  children,
}: {
  icon: typeof CircleCheck;
  tone: keyof typeof tones;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto mt-6 max-w-2xl rounded-4xl border border-line bg-panel px-6 py-10 text-center shadow-[0_18px_50px_-34px_rgb(11_60_255/0.35)] sm:px-10">
      <span className={`mx-auto grid size-16 place-items-center rounded-2xl ${tones[tone]}`}>
        <Icon aria-hidden="true" className="size-8" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">{title}</h1>
      <div className="mx-auto mt-3 max-w-md text-fg-muted">{children}</div>
    </section>
  );
}
