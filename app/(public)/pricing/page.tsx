import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Download, Minus, PencilLine, Receipt, Rocket, ServerCog } from "lucide-react";
import { HeroWave } from "@/components/marketing/landing/Dividers";
import StarField from "@/components/marketing/StarField";
import FaqList from "@/components/marketing/landing/FaqList";
import SectionHeading from "@/components/marketing/landing/SectionHeading";
import PricingHero from "@/components/marketing/pricing/PricingHero";
import { getHostingPrice, getTemplates } from "@/lib/data/templates";
import { formatPrice } from "@/lib/format";

// "/pricing" (Phase 2, step 5; redesigned 2026-11-27 from Miguelle's
// example screenshots, taking the feel only, not the layout piece by piece).
//
// 1. A centered hero in a rounded panel like the homepage's (2026-11-29).
// 2. The two ways to buy as cards. The featured card has a colored band
//    across its top. Under them, three short facts.
// 3. "Compare plans": the same two plans in a table, on a brand band between wave dividers.
// 4. Pricing questions.
// 5. A way to MigsFlow's custom websites.
// Miguelle's wave dividers lead in and out of the compare band.
//
// Every price comes from the data doorway (lib/data/templates.ts); none is
// typed into this page. Only decided facts are stated: what happens when
// someone stops paying for hosting is still an open decision, so nothing is
// promised about cancelling.

export const metadata: Metadata = {
  title: "Pricing",
  alternates: { canonical: "/pricing" },
  description: "Pay once for your website. Hosting with working forms and your own domain is an optional monthly extra.",
};

/** One line of the comparison table: true = included, false = not included, words = how. */
type Cell = boolean | string;

function CompareCell({ value }: { value: Cell }) {
  if (value === true) {
    return (
      <span className="inline-grid size-7 place-items-center rounded-full bg-accent text-white">
        <Check aria-hidden="true" className="size-4" strokeWidth={3} />
        <span className="sr-only">Included</span>
      </span>
    );
  }
  if (value === false) {
    return (
      <span className="inline-grid size-7 place-items-center text-fg-muted">
        <Minus aria-hidden="true" className="size-4" />
        <span className="sr-only">Not included</span>
      </span>
    );
  }
  return <>{value}</>;
}

/**
 * A made-up website drawn in a phone screen (decoration for the custom-website banner).
 * TO DO (Miguelle, 2026-12-14): placeholder only. Swap these for real screenshots
 * of websites once she has built them; the drawn layouts are fine until then.
 */
function MockSite({ tone }: { tone: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <div className={`overflow-hidden rounded-[1.6rem] ${dark ? "bg-[#0b1020]" : "bg-[#f4f7ff]"}`}>
      <div className="flex items-center justify-between px-4 pt-4">
        <span className={`h-2.5 w-14 rounded-full ${dark ? "bg-white/70" : "bg-[#0b1020]/70"}`} />
        <span className="h-2.5 w-6 rounded-full bg-[#0b3cff]/60" />
      </div>
      <div className={`mx-3 mt-4 rounded-2xl p-4 ${dark ? "bg-[#0b3cff]" : "bg-[#0b1020]"}`}>
        <span className="block h-3 w-4/5 rounded-full bg-white/90" />
        <span className="mt-2 block h-3 w-3/5 rounded-full bg-white/90" />
        <span className="mt-3 block h-2 w-full rounded-full bg-white/40" />
        <span className="mt-1.5 block h-2 w-5/6 rounded-full bg-white/40" />
        <span className="mt-4 block h-6 w-20 rounded-full bg-[#18c9ff]" />
      </div>
      <div className="grid grid-cols-2 gap-2 p-3">
        {[0, 1, 2, 3].map((n) => (
          <span key={n} className={`h-16 rounded-xl ${dark ? "bg-white/10" : "bg-[#0b3cff]/12"}`} />
        ))}
      </div>
      <div className="px-4 pb-5">
        <span className={`block h-2 w-full rounded-full ${dark ? "bg-white/25" : "bg-[#0b1020]/20"}`} />
        <span className={`mt-1.5 block h-2 w-2/3 rounded-full ${dark ? "bg-white/25" : "bg-[#0b1020]/20"}`} />
      </div>
    </div>
  );
}

export default async function PricingPage() {
  const [templates, hostingCents] = await Promise.all([getTemplates(), getHostingPrice()]);
  // "$450": the number shown big on the cards, without its "$" (drawn smaller beside it).
  const lowest = formatPrice(Math.min(...templates.map((template) => template.priceCents)));
  const hosting = formatPrice(hostingCents);

  const plans = [
    {
      name: "Studio Essential",
      icon: Download,
      text: "Your website, ready to download and host wherever you like.",
      price: lowest,
      cadence: "one-time",
      extra: null,
      listLabel: "What's included:",
      features: [
        "The template of your choice",
        "The live preview editor",
        "Your colors, fonts and photos",
        "Show or hide sections",
        "Download your website's files",
      ],
      note: "You set up hosting, your domain and forms yourself.",
      featured: false,
    },
    {
      name: "Studio Plus",
      icon: Rocket,
      text: "Everything handled for you: publish in one click and we keep it running.",
      price: lowest,
      cadence: "one-time",
      extra: `then ${hosting}/mo for hosting`,
      listLabel: "Everything in Studio Essential, plus:",
      features: [
        "Hosting, managed by MigsFlow",
        "One-click publishing, and restore earlier versions",
        "Your own domain, with the secure padlock",
        "Working contact forms: messages in your dashboard and inbox",
      ],
      note: null,
      featured: true,
    },
  ];

  // Three short facts under the cards. Each is something already decided.
  const facts = [
    { icon: Receipt, text: "Pay once for your template" },
    { icon: ServerCog, text: "Hosting is optional" },
    { icon: PencilLine, text: "Edit your website any time" },
  ];

  const compare: { label: string; website: Cell; hosted: Cell }[] = [
    { label: "Price", website: `From ${lowest}, once`, hosted: `From ${lowest}, once + ${hosting}/mo` },
    { label: "Template and live editor", website: true, hosted: true },
    { label: "Your colors, fonts and photos", website: true, hosted: true },
    { label: "Show or hide sections", website: true, hosted: true },
    { label: "Hosting", website: "You arrange it", hosted: "Managed by MigsFlow" },
    { label: "Publishing", website: "Upload the files yourself", hosted: "One click" },
    { label: "Restore earlier versions", website: false, hosted: true },
    { label: "Free web address", website: false, hosted: true },
    { label: "Your own domain", website: "You connect it", hosted: "Connected for you, with the padlock" },
    { label: "Contact forms", website: "Link your own form service", hosted: "Messages in your dashboard and inbox" },
  ];

  const questions = [
    {
      q: "What do I pay for?",
      a: `The template, once: from ${lowest}, depending on the template. Hosting is an optional ${hosting} a month.`,
    },
    {
      q: "Can I change my website after I buy it?",
      a: "Yes, as often as you like, in the same editor. Hosted websites go live again with one click.",
    },
    {
      q: "Why do forms only work with hosting?",
      a: 'With hosting, messages from your form arrive in your dashboard and your email with no setup. If you download your website instead, you can link your own form service when you download, or show a "call or email us" box.',
    },
    {
      q: "Do I need my own domain?",
      a: "No. Every hosted website gets a free address. You can connect a domain you own at any time.",
    },
  ];

  return (
    <>
      {/* 1. The hero: a brand-blue panel with see-through phones on each
          side (Miguelle, 2026-12-14). The plan cards below overlap its bottom. */}
      <PricingHero lowest={lowest} hosting={hosting} />

      {/* 2. The two ways to buy. The wrapper is full width so the stars
          (the homepage's twinkling StarField, Miguelle 2026-12-14) spread
          across the page behind the cards, starting below the blue hero. */}
      <div className="relative isolate">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-24 bottom-0 sm:top-32">
          <StarField />
        </div>
      <section aria-labelledby="plans-title" className="relative mx-auto -mt-24 max-w-5xl px-4 pb-16 sm:-mt-32 sm:px-6 sm:pb-20">
        <h2 id="plans-title" className="sr-only">
          Ways to buy
        </h2>
        {/* Redesign (Miguelle, 2026-12-14: "the price is too thin", "the cards
            can change", then a framed-card example she liked): each card is a
            frame with the plan's name across the top and a white card inside
            holding the price, list and button. Studio Essential's frame is
            pale blue; Studio Plus's is solid brand blue with a tilted cyan
            sticker. Names and prices in Orbitron 800, like the homepage. */}
        <ul role="list" className="grid gap-8 md:grid-cols-2 md:items-stretch md:gap-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const blue = plan.featured;
            return (
              <li
                key={plan.name}
                className={`relative flex flex-col rounded-4xl p-2 ${
                  blue
                    ? "blue-panel text-white shadow-[0_30px_70px_-25px_rgb(11_60_255/0.75)]"
                    : "essential-frame border border-line shadow-[0_24px_60px_-30px_rgb(11_60_255/0.35)] dark:border-accent/50"
                }`}
              >
                {blue && (
                  <span className="absolute -top-4 right-6 z-10 rotate-6 rounded-full bg-white px-4 py-2 font-display text-sm font-extrabold text-accent shadow-xl">
                    Everything handled
                  </span>
                )}
                {/* The frame's top strip: icon and plan name. */}
                <div className="flex items-center gap-3 px-5 pt-4 pb-5">
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                      blue ? "bg-white text-accent" : "bg-accent text-white"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3 className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">{plan.name}</h3>
                </div>

                {/* The card inside the frame. */}
                <div className="flex flex-1 flex-col rounded-[1.6rem] bg-panel p-6 text-fg sm:p-7 dark:bg-raised dark:ring-1 dark:ring-white/10">
                  <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-sm font-semibold tracking-[0.16em] text-signal uppercase">From</span>
                    <span className="font-display text-5xl font-extrabold tracking-tight sm:text-6xl">{plan.price}</span>
                    <span className="text-lg font-medium text-fg-muted">{plan.cadence}</span>
                  </p>
                  <p
                    className={`mt-3 inline-flex w-fit rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                      blue
                        ? "bg-accent text-white"
                        : "bg-accent/10 text-accent dark:bg-pop/10 dark:text-pop"
                    }`}
                  >
                    {plan.extra ?? "No monthly fee"}
                  </p>
                  <p className="mt-5 text-fg-muted">{plan.text}</p>

                  <div className="mt-6 border-t border-line pt-6">
                    <p className="font-semibold">{plan.listLabel}</p>
                    <ul role="list" className="mt-4 grid content-start gap-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex gap-3">
                          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent text-white">
                            <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                          </span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {plan.note && <p className="mt-5 text-sm text-fg-muted">{plan.note}</p>}

                  <div className="mt-auto pt-8">
                    {blue ? (
                      <Link
                        href="/templates"
                        className="group flex h-14 items-center justify-between gap-3 rounded-full bg-brand-gradient pr-2 pl-6 font-semibold text-white shadow-[0_16px_40px_-12px_rgb(11_60_255/0.45)] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
                      >
                        Choose a template
                        <span className="grid size-10 place-items-center rounded-full bg-white text-accent transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                          <ArrowUpRight aria-hidden="true" className="size-5" />
                        </span>
                      </Link>
                    ) : (
                      <Link
                        href="/templates"
                        className="group flex h-14 items-center justify-between gap-3 rounded-full border border-line-strong pr-2 pl-6 font-semibold text-fg transition-colors hover:border-accent"
                      >
                        Choose a template
                        <span className="grid size-10 place-items-center rounded-full bg-accent text-white transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                          <ArrowUpRight aria-hidden="true" className="size-5" />
                        </span>
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <ul role="list" className="mt-10 flex flex-wrap justify-center gap-3">
          {facts.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2 rounded-full border border-line bg-panel px-4 py-2 font-medium">
              <Icon aria-hidden="true" className="size-4 text-accent dark:text-pop" />
              {text}
            </li>
          ))}
        </ul>
      </section>

      </div>

      {/* 3. Compare plans (Miguelle, 2026-12-14): a full-width brand band
          between her wave dividers, like "What you get" on the homepage. The
          table sits on a rounded card; the Studio Plus column has a brand-blue
          head and a light tint all the way down. */}
      <HeroWave flip />
      <section aria-labelledby="compare-title" className="scheme-night night-band relative isolate overflow-clip">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="dot-patch absolute top-24 -left-10 size-80" />
          <div className="dot-patch absolute -right-10 bottom-10 size-80" />
          <span className="absolute top-[18%] right-[8%] hidden size-10 rotate-12 rounded-xl bg-pop/60 md:block" />
          <span className="absolute bottom-[12%] left-[7%] hidden size-20 rounded-full border-10 border-accent/12 md:block" />
          <span className="absolute top-[45%] left-[4%] size-6 rotate-45 rounded-md bg-accent/50" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
          <SectionHeading
            id="compare-title"
            eyebrow="Compare plans"
            title={
              <>
                Both plans,{" "}
                <span className="inline-block -rotate-2 rounded-full bg-brand-gradient px-[0.35em] text-white">side by side</span>
              </>
            }
            text="Same templates and the same easy editor. The difference is who keeps your website online."
          />

          {/* A real table, so screen readers can announce each answer with its row and column. */}
          <div className="mt-12 overflow-hidden rounded-4xl border border-line bg-panel shadow-[0_30px_70px_-35px_rgb(11_60_255/0.45)]">
            <table className="w-full table-fixed border-collapse text-left text-sm sm:text-base">
              <caption className="sr-only">What each plan includes</caption>
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[33%]" />
                <col className="w-[33%]" />
              </colgroup>
              <thead>
                <tr>
                  <td className="p-3 sm:p-5" />
                  <th scope="col" className="p-3 text-center align-bottom sm:p-5">
                    <span className="mx-auto mb-2 grid size-9 place-items-center rounded-xl bg-accent text-white">
                      <Download aria-hidden="true" className="size-4" />
                    </span>
                    <span className="font-display font-extrabold sm:text-lg">Studio Essential</span>
                  </th>
                  <th scope="col" className="blue-panel p-3 text-center align-bottom text-white sm:p-5">
                    <span className="mx-auto mb-2 grid size-9 place-items-center rounded-xl bg-brand-gradient text-white">
                      <Rocket aria-hidden="true" className="size-4" />
                    </span>
                    <span className="font-display font-extrabold sm:text-lg">Studio Plus</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {compare.map((row) => (
                  <tr key={row.label} className="border-t border-line">
                    <th scope="row" className="p-3 font-semibold sm:px-6 sm:py-4">
                      {row.label}
                    </th>
                    <td className="p-3 text-center text-fg-muted sm:px-5 sm:py-4">
                      <CompareCell value={row.website} />
                    </td>
                    <td className="bg-accent/6 p-3 text-center font-medium dark:bg-pop/6 sm:px-5 sm:py-4">
                      <CompareCell value={row.hosted} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <HeroWave />

      {/* 4. Pricing questions (Miguelle, 2026-12-14: redo to match the
          homepage FAQ): a pale blue rounded panel with dot patches and a
          glow; the heading and a way to ask more on the left, the answers
          on the right. */}
      <div className="px-3 pt-14 sm:px-4 sm:pt-16">
        <section
          aria-labelledby="pricing-faq-title"
          className="faq-panel relative isolate mx-auto grid max-w-7xl gap-10 overflow-clip rounded-4xl px-4 py-16 sm:px-10 sm:py-20 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16 lg:px-14"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="dot-patch absolute -top-10 -left-10 size-72" />
            <div className="dot-patch absolute -right-12 -bottom-12 size-80" />
            <div className="absolute top-1/2 right-0 h-96 w-96 -translate-y-1/2 rounded-full bg-pop/15 blur-3xl" />
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              id="pricing-faq-title"
              eyebrow="Questions"
              title={
                <>
                  About{" "}
                  <span className="inline-block -rotate-2 rounded-full bg-brand-gradient px-[0.35em] text-white">pricing</span>
                </>
              }
              text="Straight answers about what you pay and when."
              align="left"
            />
            <Link
              href="/contact"
              className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-panel px-5 font-medium transition-colors hover:border-signal/50"
            >
              Ask us something else
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:rotate-45 motion-reduce:transition-none"
              />
            </Link>
          </div>
          <FaqList items={questions} />
        </section>
      </div>

      {/* 5. MigsFlow's own custom work (redone 2026-12-14, after an app
          banner Miguelle liked): a solid brand-blue banner, words on the left,
          two phones on the right that rise out of its top edge. The phones
          show drawn website layouts, not Studio templates, since this is
          about custom websites. */}
      <section aria-labelledby="custom-title" className="px-3 pt-14 pb-20 sm:px-4 sm:pt-24 sm:pb-24">
        <div className="blue-panel relative isolate mx-auto grid max-w-7xl items-center gap-10 rounded-4xl px-6 py-14 text-white sm:px-12 sm:py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          {/* Shapes inside the banner (clipped to its rounded corners). */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-clip rounded-4xl">
            <span className="absolute -bottom-20 -left-16 size-64 rounded-full border-[14px] border-white/10" />
            <span className="absolute top-10 left-[46%] hidden size-8 rotate-12 rounded-lg bg-pop/70 lg:block" />
            <div className="absolute top-1/2 right-[10%] size-96 -translate-y-1/2 rounded-full bg-pop/25 blur-3xl" />
          </div>

          <div className="max-w-2xl">
            <p className="inline-flex -rotate-2 rounded-full bg-white px-4 py-1.5 font-display text-sm font-extrabold text-accent shadow-lg">
              Need more than a template?
            </p>
            <h2 id="custom-title" className="mt-5 font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl lg:leading-tight">
              Get a website built just for you
            </h2>
            <p className="mt-5 text-lg text-white/90">
              MigsFlow Web Design builds fully custom websites and offers SEO for businesses that need more than a
              template.
            </p>
            <a
              href="https://migsflow.com"
              target="_blank"
              rel="noopener"
              className="group mt-8 inline-flex h-14 items-center gap-3 rounded-full bg-white pr-2 pl-6 font-semibold text-accent shadow-[0_16px_40px_-12px_rgb(7_11_31/0.45)] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              Visit migsflow.com
              <span className="grid size-10 place-items-center rounded-full bg-brand-gradient text-white transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>

          {/* Two phones: the back one tilted, the front one rising above the banner. */}
          <div aria-hidden="true" className="relative hidden h-full min-h-80 lg:block">
            <div className="absolute -top-14 left-[8%] w-52 -rotate-6 rounded-[2rem] border-0 bg-white p-2 shadow-2xl">
              <MockSite tone="dark" />
            </div>
            <div className="absolute -top-36 right-[6%] w-60 rotate-3 rounded-[2.2rem] border-0 bg-white p-2 shadow-[0_40px_80px_-20px_rgb(2_10_60/0.7)]">
              <MockSite tone="light" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
