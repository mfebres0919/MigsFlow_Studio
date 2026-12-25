import type { Metadata } from "next";
import { ArrowRight, RotateCcw } from "lucide-react";
import BrowserFrame from "@/components/marketing/BrowserFrame";
import Eyebrow from "@/components/site/Eyebrow";
import SmoothScroll from "@/components/marketing/SmoothScroll";
import ScrollMotion from "@/components/motion/ScrollMotion";
import { jakarta } from "@/app/fonts/jakarta";
import BackToTop from "@/components/ui/BackToTop";
import Button from "@/components/ui/Button";

// The design foundation for the new public look (Miguelle, 2026-12-24).
// A working page for review, at /design-foundation: it shows the fonts,
// colors, buttons, panels, spacing and scroll animations that every public
// page will be built from. It is not linked from anywhere, not in the
// sitemap, and never listed by search engines (the root layout's noindex).
//
// Every heading below marked "sample wording" only shows a size. None of it
// is final copy.

export const metadata: Metadata = {
  title: "Design foundation",
  description: "Review page for the new MigsFlow Studio look: fonts, colors, buttons, panels and motion.",
};

// The top of every section on this page: label, heading, one line of text.
function SectionIntro({ id, eyebrow, title, text }: { id: string; eyebrow: string; title: string; text: string }) {
  return (
    <div className="max-w-2xl">
      <div data-reveal="left">
        <Eyebrow>{eyebrow}</Eyebrow>
      </div>
      <h2 id={id} data-reveal="words" className="mt-4 font-heading text-title text-balance">
        {title}
      </h2>
      <p data-reveal="rise" className="mt-5 text-lead text-fg-muted">
        {text}
      </p>
    </div>
  );
}

// One line of the type list: what it is on the left, how it looks on the right.
function TypeRow({ name, detail, children }: { name: string; detail: string; children: React.ReactNode }) {
  return (
    <div data-reveal="rise" className="grid gap-3 border-t border-line py-8 md:grid-cols-[14rem_1fr] md:gap-10">
      <div>
        <p className="font-semibold">{name}</p>
        <p className="mt-1 text-sm text-fg-muted">{detail}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

// Tailwind finds classes by reading files as text, so each color class is
// written out in full here.
const colors = [
  { name: "Page", value: "#ffffff", job: "Every page's background.", swatch: "bg-ink" },
  { name: "Soft panel", value: "#f5f7fb", job: "Quiet boxes that sit on the white.", swatch: "bg-soft" },
  { name: "Blue tint", value: "#eaf0ff", job: "Highlights and icon tiles.", swatch: "bg-accent-soft" },
  { name: "Line", value: "#e3e8f1", job: "Card edges and dividers.", swatch: "bg-line" },
  { name: "Brand blue", value: "#0b3cff", job: "Buttons, links and one accent per section.", swatch: "bg-accent" },
  { name: "Text", value: "#0b1020", job: "Headings and main text.", swatch: "bg-fg" },
  { name: "Supporting text", value: "#475069", job: "Paragraphs under headings, captions.", swatch: "bg-fg-muted" },
  { name: "Night", value: "#0b1020", job: "One dark panel a page, at most.", swatch: "bg-fg" },
];

const moves = [
  { effect: "rise", name: "Rise", use: "Paragraphs, buttons, list rows." },
  { effect: "left", name: "From the left", use: "The small label above a heading." },
  { effect: "right", name: "From the right", use: "Something beside the text." },
  { effect: "card", name: "Card", use: "Cards, pictures, device frames." },
  { effect: "fade", name: "Fade", use: "Quiet details that shouldn't travel." },
];

export default function DesignFoundationPage() {
  return (
    // jakarta.variable turns the heading font on for this page. "page-white"
    // (app/globals.css) is the new look's colors: white, and light only.
    <div className={`${jakarta.variable} page-white min-h-dvh`}>
      <main id="main" className="mx-auto max-w-page px-5 sm:px-8">
        {/* Intro */}
        <section aria-labelledby="foundation-title" className="pt-16 pb-section sm:pt-24">
          <div data-reveal="left">
            <Eyebrow>Design foundation · draft for review</Eyebrow>
          </div>
          <h1 id="foundation-title" data-reveal="words" className="mt-5 max-w-4xl font-heading text-hero text-balance">
            The new MigsFlow Studio look, one piece at a time.
          </h1>
          <p data-reveal="rise" className="mt-6 max-w-2xl text-lead text-fg-muted">
            This page is for review only. It shows the fonts, colors, buttons, panels, spacing and scroll animations
            that every public page will be built from. Nothing here is final until you approve it.
          </p>
          <div data-reveal="rise" className="mt-9 flex flex-wrap gap-3">
            <Button look="site" href="#type">
              See the fonts
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
            <Button look="site" href="#motion" variant="secondary">
              See the motion
            </Button>
          </div>
        </section>

        {/* Typography */}
        <section id="type" aria-labelledby="type-title" className="scroll-mt-10 pb-section">
          <SectionIntro
            id="type-title"
            eyebrow="Typography"
            title="Two fonts, each with one job."
            text="Plus Jakarta Sans for headings. Poppins for everything you read. The wording below is sample text that only shows each size."
          />
          <div className="mt-12 border-b border-line">
            <TypeRow name="Hero heading" detail="Plus Jakarta Sans Bold · 40 to 76px · one per page">
              <p className="font-heading text-hero text-balance">A website that works as hard as you do.</p>
            </TypeRow>
            <TypeRow name="Section heading" detail="Plus Jakarta Sans Bold · 32 to 52px">
              <p className="font-heading text-title text-balance">Pick a design. Make it yours.</p>
            </TypeRow>
            <TypeRow name="Card heading" detail="Plus Jakarta Sans SemiBold · 22 to 26px">
              <p className="font-heading text-heading">Change your words and photos any time</p>
            </TypeRow>
            <TypeRow name="Lead paragraph" detail="Poppins Regular · 17 to 20px · under a heading">
              <p className="max-w-2xl text-lead text-fg-muted">
                The first paragraph under a heading is a little larger and softer than the rest, so the eye lands on
                it straight after the title.
              </p>
            </TypeRow>
            <TypeRow name="Body text" detail="Poppins Regular · 16px">
              <p className="max-w-2xl">
                Body text never goes below 16px, on any screen. Lines stay short enough to read comfortably, and
                important words use Poppins SemiBold, <span className="font-semibold">like this</span>.
              </p>
            </TypeRow>
            <TypeRow name="Small text" detail="Poppins Regular · 14px · captions and notes">
              <p className="text-sm text-fg-muted">Notes, captions and the small print under a form.</p>
            </TypeRow>
            <TypeRow name="Label" detail="Poppins SemiBold · 13px · capitals, spaced out">
              <Eyebrow>How it works</Eyebrow>
            </TypeRow>
          </div>
        </section>

        {/* Color */}
        <section id="color" aria-labelledby="color-title" className="scroll-mt-10 pb-section">
          <SectionIntro
            id="color-title"
            eyebrow="Color"
            title="White first. Blue where it counts."
            text="The page is always plain white. Blue is kept for buttons, links and one highlight in each section, so it always means something."
          />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {colors.map((color) => (
              <li key={color.name} data-reveal="card" className="rounded-panel border border-line p-3">
                <div aria-hidden="true" className={`h-28 rounded-md border border-line ${color.swatch}`} />
                <div className="px-2 pt-4 pb-2">
                  <p className="flex items-baseline justify-between gap-3 font-semibold">
                    {color.name}
                    <span className="text-sm font-normal text-fg-muted">{color.value}</span>
                  </p>
                  <p className="mt-1 text-sm text-fg-muted">{color.job}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Buttons and labels */}
        <section id="buttons" aria-labelledby="buttons-title" className="scroll-mt-10 pb-section">
          <SectionIntro
            id="buttons-title"
            eyebrow="Buttons and labels"
            title="One main button for each screen."
            text="The filled blue button is the one thing we most want pressed. Everything else is quieter, so the choice is obvious."
          />
          <div className="mt-12 grid gap-5 lg:grid-cols-2">
            <div data-reveal="card" className="rounded-panel bg-soft p-8 sm:p-10">
              <h3 className="font-heading text-heading">Buttons</h3>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Button look="site">
                  Main button
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
                <Button look="site" variant="secondary">Second choice</Button>
                <Button look="site" variant="ghost">Quiet link</Button>
              </div>
              <p className="mt-6 text-sm text-fg-muted">
                Hover over each one: the new color rises slowly from the bottom. All buttons are 44px tall, so they
                are easy to tap on a phone.
              </p>
            </div>
            <div data-reveal="card" className="rounded-panel bg-soft p-8 sm:p-10">
              <h3 className="font-heading text-heading">Labels and tags</h3>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Eyebrow>Section label</Eyebrow>
                <span className="rounded-lg bg-accent-soft px-3.5 py-1.5 text-sm font-semibold text-accent">
                  Blue tag
                </span>
                <span className="rounded-lg border border-line bg-panel px-3.5 py-1.5 text-sm font-medium">
                  Plain tag
                </span>
                <span className="rounded-lg bg-fg px-3.5 py-1.5 text-sm font-medium text-ink">Dark tag</span>
              </div>
              <p className="mt-6 text-sm text-fg-muted">
                Tags name a kind of business or a feature. They are never used for decoration.
              </p>
            </div>
          </div>
        </section>

        {/* Panels and cards */}
        <section id="panels" aria-labelledby="panels-title" className="scroll-mt-10 pb-section">
          <SectionIntro
            id="panels-title"
            eyebrow="Panels and cards"
            title="Pieces that sit on the white."
            text="Sections don't change the page's background. Each one places its own rounded panels on the white instead, with plenty of room around them."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <article data-reveal="card" className="rounded-panel border border-line p-7">
              <h3 className="font-heading text-heading">White card</h3>
              <p className="mt-3 text-fg-muted">A thin line and no shadow. For lists of things that are equal.</p>
            </article>
            <article data-reveal="card" className="rounded-panel bg-soft p-7">
              <h3 className="font-heading text-heading">Soft card</h3>
              <p className="mt-3 text-fg-muted">A quiet tint and no line. For supporting details.</p>
            </article>
            <article data-reveal="card" className="rounded-panel bg-accent-soft p-7">
              <h3 className="font-heading text-heading">Blue card</h3>
              <p className="mt-3 text-fg-muted">The one card in a group we want noticed first.</p>
            </article>
          </div>
          <div data-reveal="card" className="panel-night mt-5 rounded-panel p-8 sm:p-12 lg:p-16">
            <Eyebrow>Night panel</Eyebrow>
            <h3 className="mt-4 max-w-2xl font-heading text-title text-balance">
              One dark panel a page, for the moment that matters most.
            </h3>
            <p className="mt-5 max-w-xl text-lead text-fg-muted">
              Usually the closing invitation at the bottom. Used once, it stands out. Used everywhere, nothing does.
            </p>
            <div className="mt-8">
              <Button look="site" variant="light">
                Button on a dark panel
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
          <dl data-reveal="rise" className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="font-semibold">Page width</dt>
              <dd className="mt-1 text-sm text-fg-muted">Content is never wider than 1216px.</dd>
            </div>
            <div>
              <dt className="font-semibold">Side space</dt>
              <dd className="mt-1 text-sm text-fg-muted">20px on phones, 32px on larger screens.</dd>
            </div>
            <div>
              <dt className="font-semibold">Between sections</dt>
              <dd className="mt-1 text-sm text-fg-muted">72px on phones, growing to 128px.</dd>
            </div>
            <div>
              <dt className="font-semibold">Corners</dt>
              <dd className="mt-1 text-sm text-fg-muted">Buttons, cards and panels 10px. Small tags 8px.</dd>
            </div>
          </dl>
        </section>

        {/* Motion */}
        <section id="motion" aria-labelledby="motion-title" data-replay-zone className="scroll-mt-10 pb-section">
          <SectionIntro
            id="motion-title"
            eyebrow="Motion"
            title="Each section builds itself as you reach it."
            text="The same feel as the Bright Haven template: pieces sharpen and settle into place, one after another, and each plays only once. Visitors who turn animations off on their device see everything straight away."
          />
          <div className="mt-8">
            <Button look="site" variant="secondary" data-replay>
              <RotateCcw aria-hidden="true" className="size-4" />
              Play this section again
            </Button>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {moves.map((move) => (
              <li key={move.effect} data-reveal={move.effect} className="rounded-panel border border-line p-6">
                <p className="font-heading text-heading">{move.name}</p>
                <p className="mt-2 text-sm text-fg-muted">{move.use}</p>
              </li>
            ))}
          </ul>
          <p data-reveal="rise" className="mt-10 max-w-2xl text-fg-muted">
            <span className="font-semibold text-fg">Word by word:</span> section headings, like the ones on this page.{" "}
            <span className="font-semibold text-fg">Tied to scrolling:</span> the website below starts tilted back
            and lies flat as you scroll it up the screen.
          </p>
          {/* perspective: gives the tilt its depth. */}
          <div className="mt-12 perspective-[1400px]">
            <div data-scrub="flatten" className="mx-auto max-w-4xl origin-bottom will-change-transform">
              <BrowserFrame
                src="/images/templates/cleaning-brighthaven/card.webp"
                address="Bright Haven template"
                sizes="(min-width: 960px) 896px, 92vw"
              />
            </div>
          </div>
        </section>

        <p className="border-t border-line py-10 text-sm text-fg-muted">
          Review page only. Next, once this is approved: the homepage hero.
        </p>
      </main>
      <BackToTop />
      <SmoothScroll />
      <ScrollMotion />
    </div>
  );
}
