import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HeroWave } from "@/components/marketing/landing/Dividers";
import FeaturedTemplates from "@/components/marketing/landing/FeaturedTemplates";
import HowItWorks from "@/components/marketing/landing/HowItWorks";
import Included from "@/components/marketing/landing/Included";
import LandingFaq from "@/components/marketing/landing/LandingFaq";
import TemplateFan, { type FanCard } from "@/components/marketing/landing/TemplateFan";
import DemoLabel from "@/components/ui/DemoLabel";
import { getAllTemplates, getHostingPrice } from "@/lib/data/templates";
import { formatPrice } from "@/lib/format";
import { getIndustry, industries } from "@/lib/industries";
import { fanTemplateIds, templateFanImage } from "@/lib/showcase";

// The homepage ("/").
//
// Redesign (Miguelle, 2026-12-14): every section gets its own background
// (dark hero, light steps, blue templates panel, dark "included", pale FAQ),
// a neon cyan pop color (lime was tried first and dropped), bolder Orbitron, and plain words for small business
// owners. Studio sells one-page websites (landing pages) for now.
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
    "Ready-made one-page websites for small business owners. Pick a design, add your details with a live preview, and publish. No code needed.",
};

export default async function Home() {
  const [templates, hostingCents] = await Promise.all([getAllTemplates(), getHostingPrice()]);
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
      {/* The hero: a pale brand-blue band in light mode, deep navy in dark mode
          (Miguelle, 2026-12-14: each section gets its own background, and
          more personality: a neon cyan highlight, tilted stickers, bolder type). */}
      {/* Full width, from the very top of the page: -mt-21 pulls it up under
          the sticky header (header 68px + the layout's 16px gap), so the
          header floats on the hero (Miguelle, 2026-12-14). */}
      <div className="-mt-21">
        <section
          aria-labelledby="hero-title"
          className="scheme-night hero-full relative isolate overflow-clip pt-32 sm:pt-40"
        >
          <div className="mx-auto max-w-4xl px-4 text-center motion-safe:animate-rise sm:px-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-4 py-1.5 text-sm font-medium text-fg-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-signal" />
              Ready-made websites for small business owners
            </p>

            <h1
              id="hero-title"
              className="mt-7 font-display text-[2.4rem] leading-[1.15] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl"
            >
              A simple{" "}
              <span className="inline-block -rotate-2 rounded-full bg-brand-gradient px-[0.35em] text-white">website</span>{" "}
              for your small business
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-lg text-fg-muted sm:text-xl">
              Pick a design, add your business details, and publish. One clear page that tells customers who you are,
              what you do and how to reach you. No code and no designer needed.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-x-4 gap-y-4">
              <Link
                href="/templates"
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-brand-gradient pr-2 pl-6 font-semibold text-white shadow-[0_16px_40px_-12px_rgb(11_60_255/0.45)] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
              >
                Browse templates
                <span className="grid size-10 place-items-center rounded-full bg-white text-accent transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                  <ArrowUpRight aria-hidden="true" className="size-5" />
                </span>
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-14 items-center gap-2 rounded-full border border-line-strong px-6 font-semibold text-fg transition-colors hover:border-accent hover:bg-panel/50"
              >
                Try the editor
              </Link>
            </div>

            <p className="mt-6 text-sm text-fg-muted">
              From <strong className="text-fg">{formatPrice(lowestCents)}</strong>, paid once. Hosting{" "}
              <strong className="text-fg">{hosting}/month</strong> if you want it.
            </p>
            <div className="mt-4">
              <DemoLabel>Prototype: prices are not final and nothing is for sale yet</DemoLabel>
            </div>
          </div>

          <div className="relative mt-12 motion-safe:animate-rise [animation-delay:150ms] sm:mt-16">
            {/* Tilted "stickers" around the cards. Decoration: the same
                points are said in words above and below. */}
            <span
              aria-hidden="true"
              className="absolute top-6 left-[6%] z-40 hidden -rotate-12 rounded-full bg-brand-gradient px-4 py-2 font-display text-sm font-extrabold text-white shadow-xl md:block"
            >
              No code
            </span>
            <span
              aria-hidden="true"
              className="absolute top-24 right-[5%] z-40 hidden rotate-[10deg] rounded-full bg-white px-4 py-2 font-display text-sm font-extrabold text-[#0b1020] shadow-xl md:block"
            >
              Live preview
            </span>
            <span
              aria-hidden="true"
              className="absolute right-[18%] bottom-10 z-40 hidden -rotate-6 rounded-full bg-accent px-4 py-2 font-display text-sm font-extrabold text-white shadow-xl lg:block"
            >
              Phone-ready
            </span>
            <TemplateFan cards={cards} />
          </div>
        </section>
        {/* Miguelle's wave divider leads from the hero into "How it works". */}
        <HeroWave />
      </div>

      <HowItWorks hostingPrice={hosting} />
      <FeaturedTemplates featured={featured} total={templates.length} />
      <Included />
      <LandingFaq hostingPrice={hosting} lowestPrice={formatPrice(lowestCents)} />
    </>
  );
}
