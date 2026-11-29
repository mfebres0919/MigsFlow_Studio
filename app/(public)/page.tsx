import type { Metadata } from "next";
import Link from "next/link";
import { LayoutTemplate, Play } from "lucide-react";
import StarField from "@/components/marketing/StarField";
import { FlowDivider } from "@/components/marketing/landing/Dividers";
import FeaturedTemplates from "@/components/marketing/landing/FeaturedTemplates";
import HowItWorks from "@/components/marketing/landing/HowItWorks";
import Included from "@/components/marketing/landing/Included";
import LandingFaq from "@/components/marketing/landing/LandingFaq";
import TemplateFan, { type FanCard } from "@/components/marketing/landing/TemplateFan";
import DemoLabel from "@/components/ui/DemoLabel";
import { getHostingPrice, getTemplates } from "@/lib/data/templates";
import { formatPrice } from "@/lib/format";
import { getIndustry, industries } from "@/lib/industries";
import { fanTemplateIds, templateFanImage } from "@/lib/showcase";

// The homepage ("/").
//
// The hero (Miguelle, 2026-11-29): centered words over a fan of tilted
// template cards, after a portfolio hero Miguelle liked. It replaced the
// earlier hero (words on the left, a laptop and phone cycling through
// templates on the right, after migsflow.com). The Orbitron headline, the
// gradient button and the play-style second button are kept from it.
// Below the hero: how it works, one template per industry, what's included,
// and a short FAQ (components/marketing/landing/).
//
// Like the marketplace, this runs on the server and is built ahead of time.

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description:
    "Professionally designed website templates for small businesses. Pick one, make it yours with a live preview, and publish it. No code.",
};

export default async function Home() {
  const [templates, hostingCents] = await Promise.all([getTemplates(), getHostingPrice()]);
  const lowestCents = Math.min(...templates.map((template) => template.priceCents));
  const hosting = formatPrice(hostingCents);
  const featured = industries.flatMap((industry) => templates.find((template) => template.industry === industry.slug) ?? []);

  const cards: FanCard[] = fanTemplateIds.flatMap((id) => {
    const template = templates.find((entry) => entry.id === id);
    if (!template) return [];
    return [{ id, name: template.name, industry: getIndustry(template.industry)?.label ?? "", image: templateFanImage(id) }];
  });

  return (
    <>
      <div className="px-3 sm:px-4">
        <section
          aria-labelledby="hero-title"
          // The bottom fades softly into the page (no hard edge), leading
          // straight into "How it works" (Miguelle, 2026-11-29).
          className="hero-panel relative isolate overflow-clip rounded-t-4xl border-x border-t border-line pt-12 pb-10 text-fg mask-[linear-gradient(to_bottom,black_78%,transparent)] sm:pt-16"
        >
          <StarField />

          <div className="mx-auto max-w-3xl px-4 text-center motion-safe:animate-rise sm:px-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/85 px-3.5 py-1.5 text-sm font-medium text-fg-muted shadow-sm">
              <span aria-hidden="true" className="size-2 rounded-full bg-signal" />
              Website templates for any small business
            </p>

            <h1
              id="hero-title"
              className="mt-6 font-display text-[2.35rem] leading-[1.15] font-medium tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Start With A Template, <span className="text-brand-gradient">Make It Anything You Need</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-fg-muted">
              Pick a professionally designed template, fill in your business details with a live preview, and publish it.
              Templates from <strong className="text-fg">{formatPrice(lowestCents)}</strong> one-time, hosting{" "}
              <strong className="text-fg">{hosting}/mo</strong> optional.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-5">
              <Link
                href="/templates"
                className="bg-brand-gradient group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full pr-2 pl-6 font-medium text-white shadow-[0_16px_28px_-10px_rgb(11_60_255/0.6)] transition-transform before:absolute before:inset-0 before:bg-linear-to-b before:from-white/20 before:to-transparent hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                <span className="relative">Browse templates</span>
                <span className="relative grid size-10 place-items-center rounded-full bg-white/20">
                  <LayoutTemplate aria-hidden="true" className="size-5" />
                </span>
              </Link>
              <Link href="/signup" className="group inline-flex items-center gap-3.5 rounded-full pr-3 font-medium">
                <span className="grid size-12 place-items-center rounded-full bg-panel text-accent shadow-lg shadow-accent/20 ring-1 ring-line transition-transform group-hover:scale-105 motion-reduce:transition-none dark:text-signal">
                  <Play aria-hidden="true" className="ml-0.5 size-5 fill-current" />
                </span>
                Try the editor
              </Link>
            </div>

            <div className="mt-6">
              <DemoLabel>Prototype: prices are not final and nothing is for sale yet</DemoLabel>
            </div>
          </div>

          <div className="mt-12 motion-safe:animate-rise [animation-delay:150ms] sm:mt-14">
            <TemplateFan cards={cards} />
          </div>
        </section>
      </div>

      <HowItWorks hostingPrice={hosting} />
      <FlowDivider />
      <FeaturedTemplates featured={featured} total={templates.length} />
      <Included />
      <LandingFaq hostingPrice={hosting} lowestPrice={formatPrice(lowestCents)} />
    </>
  );
}
