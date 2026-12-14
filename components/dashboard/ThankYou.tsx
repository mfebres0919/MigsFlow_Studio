import Image from "next/image";
import Link from "next/link";
import { CircleCheck, Globe, ListChecks, PenLine, Receipt, Rocket } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import DemoLabel from "@/components/ui/DemoLabel";
import { formatDate, formatMoney } from "@/lib/format";
import type { CheckoutResult } from "@/lib/server/purchases";
import { templateCardImage } from "@/lib/showcase";

// The thank-you page after a paid checkout (redesigned 2026-12-14, Miguelle:
// "just like this random white card plopped at the very top"): a blue
// welcome banner with the template's picture, what to do next, and the receipt.

type ThankYouProps = {
  result: Extract<CheckoutResult, { status: "paid" }>;
  email: string;
  /** True while Stripe's test key is in use. */
  testMode: boolean;
};

export default function ThankYou({ result, email, testMode }: ThankYouProps) {
  const next = [
    {
      icon: PenLine,
      title: "Make it yours",
      text: "Add your business name, services, photos and colors in the editor.",
      href: `/dashboard/websites/${result.websiteId}/edit`,
      label: "Open the editor",
    },
    {
      icon: Rocket,
      title: "Publish it",
      text: "When it looks right, press Publish. Visitors only see what you publish.",
      href: "/dashboard/publishing",
      label: "Hosting & publishing",
    },
    {
      icon: Globe,
      title: "Use your own address",
      text: "Connect a domain like yourbusiness.com, or keep the free address.",
      href: "/dashboard/domains",
      label: "Domains",
    },
  ];

  return (
    <div className="grid gap-6">
      {/* The welcome banner, with the template's picture on wider screens. */}
      <section
        aria-labelledby="thanks-title"
        className="blue-panel relative overflow-hidden rounded-panel p-6 text-white shadow-[0_24px_60px_-30px_rgb(11_60_255/0.7)] sm:p-10"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full border-[28px] border-white/10"
        />
        <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold">
              <CircleCheck aria-hidden="true" className="size-4" />
              Payment received
            </span>
            <h1 id="thanks-title" className="mt-4 font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Thank you! {result.templateName} is yours
            </h1>
            <p className="mt-3 max-w-xl text-lg text-white/90">
              Your new website is in your account and ready to edit. Take your time: nothing goes live until you
              publish it.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href={`/dashboard/websites/${result.websiteId}/edit`} variant="light">
                <PenLine aria-hidden="true" className="size-5" />
                Start editing
              </Button>
              <Link
                href="/dashboard/websites"
                className="inline-flex h-11 items-center rounded-full border border-white/60 px-6 font-semibold transition-colors hover:bg-white/10"
              >
                My websites
              </Link>
            </div>
          </div>
          <div aria-hidden="true" className="hidden rotate-2 rounded-3xl bg-white p-3 shadow-2xl lg:block">
            <Image
              src={templateCardImage(result.templateId)}
              alt=""
              width={1200}
              height={750}
              className="aspect-16/10 w-full rounded-2xl object-cover object-top"
            />
          </div>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card icon={ListChecks} title="What's next">
          <ol className="grid gap-3">
            {next.map(({ icon: Icon, title, text, href, label }, index) => (
              <li key={title} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent dark:bg-raised dark:text-signal">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-48 flex-1">
                  <p className="font-semibold">
                    <span className="text-fg-muted">{index + 1}. </span>
                    {title}
                  </p>
                  <p className="text-sm text-fg-muted">{text}</p>
                </div>
                <Button href={href} variant="secondary" size="sm">
                  {label}
                </Button>
              </li>
            ))}
          </ol>
        </Card>

        <Card icon={Receipt} title="Your receipt">
          <dl className="grid gap-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Template</dt>
              <dd className="text-right font-semibold">{result.templateName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Plan</dt>
              <dd className="font-semibold">Studio Essential</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Receipt</dt>
              <dd className="font-mono">{result.receiptNumber}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fg-muted">Date</dt>
              <dd>{formatDate(result.paidAt)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
              <dt className="font-semibold">Paid</dt>
              <dd className="font-display text-2xl font-extrabold">{formatMoney(result.amountCents)}</dd>
            </div>
          </dl>
          {email && <p className="mt-4 text-xs break-all text-fg-muted">Account: {email}</p>}
          <div className="mt-4 grid gap-3">
            <Button href="/dashboard/billing" variant="secondary">
              View billing
            </Button>
            {/* Project rule: anything not real is labeled on screen. */}
            {testMode && <DemoLabel>Test payment: no real money moved</DemoLabel>}
          </div>
        </Card>
      </div>
    </div>
  );
}
