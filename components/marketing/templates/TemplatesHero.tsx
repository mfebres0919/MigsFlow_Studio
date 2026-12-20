import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  BadgeDollarSign,
  Eye,
  PenLine,
  Smartphone,
  Sparkles,
} from "lucide-react";
import BrowserFrame from "@/components/marketing/BrowserFrame";
import { industries, showTemplateCategories } from "@/lib/industries";
import { templateCardImage, templateFanImage } from "@/lib/showcase";
import type { Template } from "@/lib/types";

// The Templates page hero (Miguelle, 2026-12-14, after two hero examples she
// liked: words on the left, a big product picture on the right with small
// tiles floating around it over a soft blue sphere). In Studio's look: the
// full-width brand band from the homepage under the floating header, the
// Orbitron headline with a cyan pill, the cyan button.
//
// The picture is real: a template in a browser window, a second template on
// a phone in front of it. The tiles name things Studio really does. Nothing
// moves on its own after the page loads (only a one-time rise), so it needs
// no pause button.

const addresses: Record<string, string> = {
  moving: "yourmovers.com",
  cleaning: "yourcleaning.com",
  nonprofit: "yourcause.org",
};

const facts = [
  { icon: BadgeDollarSign, text: "One price, paid once" },
  { icon: PenLine, text: "Edit it yourself" },
  { icon: Smartphone, text: "Looks right on phones" },
];

export default function TemplatesHero({
  templates,
}: {
  templates: Template[];
}) {
  const [front, phone] = templates;

  return (
    <section
      aria-labelledby="templates-title"
      className="scheme-night hero-full relative isolate overflow-clip pt-32 pb-20 sm:pt-40 lg:pb-28"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-10">
        {/* The words. */}
        <div className="motion-safe:animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-4 py-1.5 text-sm font-medium text-fg-muted">
            <span aria-hidden="true" className="size-2 rounded-full bg-signal" />
            One-page website templates
          </p>
          <h1
            id="templates-title"
            className="mt-7 font-display text-[2.4rem] leading-[1.15] font-extrabold tracking-tight text-balance sm:text-6xl"
          >
            Templates made to fit{" "}
            <span className="inline-block -rotate-2 rounded-full bg-brand-gradient px-[0.35em] text-white">
              any business
            </span>
          </h1>
          <p className="mt-7 max-w-xl text-lg text-fg-muted sm:text-xl">
            Every template has the sections most websites need. Change the
            words, photos, colors and sections yourself. No code.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#browse"
              className="group inline-flex h-14 items-center gap-3 rounded-full bg-brand-gradient pr-2 pl-6 font-semibold text-white shadow-[0_16px_40px_-12px_rgb(11_60_255/0.45)] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              Browse templates
              <span className="grid size-10 place-items-center rounded-full bg-white text-accent transition-transform group-hover:translate-y-0.5 motion-reduce:transition-none">
                <ArrowDown aria-hidden="true" className="size-5" />
              </span>
            </a>
            <Link
              href="/signup"
              className="inline-flex h-14 items-center gap-2 rounded-full border border-line-strong px-6 font-semibold text-fg transition-colors hover:border-accent hover:bg-panel/50"
            >
              Try the editor
            </Link>
          </div>

          <ul
            role="list"
            className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium"
          >
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon
                  aria-hidden="true"
                  className="size-5 text-accent dark:text-pop"
                />
                {text}
              </li>
            ))}
          </ul>

          {/* Real links to each industry's page. */}
          {showTemplateCategories && (
            <nav
              aria-label="Templates by industry"
              className="mt-8 flex flex-wrap items-center gap-2"
            >
              <span className="mr-1 text-sm text-fg-muted">Made for:</span>
              {industries.map((industry) => (
                <Link
                  key={industry.slug}
                  href={`/templates/industry/${industry.slug}`}
                  className="inline-flex min-h-9 items-center rounded-full border border-line bg-panel px-4 text-sm font-medium transition-colors hover:border-accent"
                >
                  {industry.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        {/* The picture (decoration: the same templates are listed below). */}
        {front && (
          <div
            aria-hidden="true"
            className="relative mx-auto w-full max-w-2xl motion-safe:animate-rise [animation-delay:150ms]"
          >
            {/* The soft blue sphere behind everything. */}
            <div className="absolute top-1/2 left-1/2 -z-10 aspect-square w-[105%] -translate-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgb(24_201_255/0.35),rgb(11_60_255/0.22)_55%,transparent_72%)]" />
            <div className="absolute top-[8%] left-1/2 -z-10 aspect-square w-[70%] -translate-x-1/2 rounded-full border border-accent/20" />

            {/* A dashed path from the "Live preview" tile to the window. */}
            <svg
              viewBox="0 0 200 120"
              className="absolute -top-10 left-[6%] hidden w-48 sm:block"
            >
              <path
                d="M10 110 C 30 40, 90 10, 190 30"
                fill="none"
                stroke="var(--color-signal)"
                strokeOpacity="0.5"
                strokeWidth="2"
                strokeDasharray="6 7"
              />
            </svg>

            <div className="relative ml-auto w-[92%] rotate-2 sm:w-[88%]">
              <BrowserFrame
                src={templateCardImage(front.id)}
                address={addresses[front.industry] ?? "yourbusiness.com"}
                sizes="(min-width: 1024px) 560px, 90vw"
                preload
              />
            </div>

            {phone && (
              <div className="absolute -bottom-10 left-0 w-[30%] max-w-44 -rotate-6 rounded-[1.8rem] border-0 bg-[#0b1020] p-1 shadow-[0_30px_60px_-20px_rgb(2_10_60/0.6)]">
                <div className="relative aspect-480/664 overflow-hidden rounded-[1.45rem]">
                  <Image
                    src={templateFanImage(phone.id)}
                    alt=""
                    fill
                    sizes="176px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            )}

            {/* Floating tiles. */}
            <div className="absolute -top-12 left-[2%] hidden items-center gap-2 rounded-2xl border border-line bg-panel/90 px-3.5 py-2.5 shadow-xl backdrop-blur-sm sm:flex">
              <span className="grid size-8 place-items-center rounded-xl bg-accent text-white">
                <Eye className="size-4" />
              </span>
              <span className="font-display text-sm font-extrabold">
                Live preview
              </span>
            </div>

            <div className="absolute -top-8 right-[3%] grid size-14 rotate-6 place-items-center rounded-2xl bg-brand-gradient text-white shadow-xl">
              <Sparkles className="size-6" />
            </div>

            <div className="absolute top-[42%] -right-2 hidden rotate-3 rounded-2xl border border-line bg-panel/90 p-3 shadow-xl backdrop-blur-sm sm:block">
              <p className="font-display text-xs font-extrabold">Your colors</p>
              <span className="mt-2 flex gap-1.5">
                <span className="size-6 rounded-md bg-accent" />
                <span className="size-6 rounded-md bg-pop" />
                <span className="size-6 rounded-md bg-[#ff7a59]" />
                <span className="size-6 rounded-md bg-[#16a34a]" />
              </span>
            </div>

            <div className="absolute right-[12%] -bottom-12 flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-white shadow-xl">
              <Smartphone className="size-4" />
              <span className="font-display text-sm font-extrabold">
                Phone-ready
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
