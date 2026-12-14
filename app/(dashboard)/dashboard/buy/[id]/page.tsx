import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronLeft, CreditCard } from "lucide-react";
import CheckoutButton from "@/components/dashboard/CheckoutButton";
import DemoLabel from "@/components/ui/DemoLabel";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import { getTemplate } from "@/lib/data/templates";
import { formatMoney } from "@/lib/format";
import { stripeTestMode } from "@/lib/server/stripe";
import { templateCardImage } from "@/lib/showcase";
import { getTemplateDefinition } from "@/templates/registry";

// "/dashboard/buy/<template id>": the order summary before paying (Phase 4,
// 2026-12-14). "Buy this template" on a template's page comes here. It's
// under /dashboard, so signed-out visitors are sent to Log in first and
// brought straight back (proxy.ts).
export const metadata: Metadata = { title: "Buy a template" };

export default function BuyPage({ params, searchParams }: PageProps<"/dashboard/buy/[id]">) {
  return (
    <>
      <PageHeader title="Your order" description="Check the details, then pay securely with Stripe." />
      <Suspense fallback={<LoadingState label="Loading your order" />}>
        <Order params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Order({ params, searchParams }: Pick<PageProps<"/dashboard/buy/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { cancelled } = await searchParams;
  const template = await getTemplate(id);
  if (!template || !getTemplateDefinition(id)) notFound();
  const testMode = stripeTestMode();

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <section
        aria-labelledby="order-template"
        className="rounded-4xl border border-line bg-panel p-4 shadow-[0_18px_50px_-34px_rgb(11_60_255/0.35)] sm:p-6"
      >
        <div className="rounded-3xl bg-band p-4 sm:p-6">
          <Image
            src={templateCardImage(template.id)}
            alt=""
            width={1200}
            height={750}
            className="aspect-16/10 w-full rounded-2xl border border-line object-cover object-top shadow-[0_14px_30px_-20px_rgb(11_16_32/0.5)]"
          />
        </div>
        <h2 id="order-template" className="mt-5 font-display text-2xl font-extrabold tracking-tight">
          {template.name}
        </h2>
        <p className="mt-2 text-fg-muted">{template.summary}</p>
        <h3 className="mt-5 text-sm font-semibold">What you get</h3>
        <ul role="list" className="mt-2 grid gap-2 sm:grid-cols-2">
          {template.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-accent text-white">
                <Check aria-hidden="true" className="size-3.5" />
              </span>
              {feature}
            </li>
          ))}
        </ul>
        <Link
          href={`/templates/${template.id}`}
          className="mt-6 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-signal underline-offset-4 hover:underline"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Back to the template
        </Link>
      </section>

      <aside aria-labelledby="order-summary" className="grid gap-4 lg:sticky lg:top-10">
        <div className="rounded-4xl border border-line bg-panel p-5 shadow-[0_18px_50px_-34px_rgb(11_60_255/0.35)] sm:p-6">
          <h2 id="order-summary" className="font-display text-lg font-extrabold tracking-tight">
            Summary
          </h2>
          <dl className="mt-4 grid gap-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Plan</dt>
              <dd className="font-semibold">Studio Essential</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Template</dt>
              <dd className="text-right font-semibold">{template.name}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
              <dt className="font-semibold">Total today</dt>
              <dd className="font-display text-2xl font-extrabold">
                {formatMoney(template.priceCents)}
                <span className="block text-right font-sans text-xs font-medium text-fg-muted">one-time</span>
              </dd>
            </div>
          </dl>

          {cancelled && (
            <p role="status" className="mt-4 rounded-2xl bg-raised px-4 py-3 text-sm">
              Payment cancelled. Nothing was charged. You can try again whenever you&apos;re ready.
            </p>
          )}

          <div className="mt-5">
            <CheckoutButton templateId={template.id} />
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs text-fg-muted">
            <CreditCard aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            You&apos;ll pay on Stripe&apos;s secure page. Studio never sees or stores your card details.
          </p>
        </div>

        {/* Project rule: anything not real is labeled on screen. */}
        {testMode && (
          <div className="rounded-3xl border border-warning/50 bg-warning/10 p-4 text-sm">
            <DemoLabel>Test mode</DemoLabel>
            <p className="mt-2">
              No real money moves. Pay with the test card <span className="font-mono font-semibold">4242 4242 4242 4242</span>,
              any future date, any 3-digit code and any ZIP code.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
