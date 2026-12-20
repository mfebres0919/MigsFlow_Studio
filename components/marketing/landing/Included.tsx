"use client";

import { useState } from "react";
import { Eye, EyeOff, ImageDown, Palette, ShieldCheck, Smartphone } from "lucide-react";
import { HeroWave } from "@/components/marketing/landing/Dividers";
import SectionHeading from "@/components/marketing/landing/SectionHeading";

// "What's included": what every template comes with. Each point describes
// something Studio really does (or will do once publishing is built),
// never a promise about results.
//
// Redesign (Miguelle, 2026-12-14): a full-width brand band, pale blue in
// light mode and deep navy in dark mode (".scheme-night"), with the first card filled in solid brand blue and a
// neon cyan icon, so the section has its own look. Plain wording.
//
// Cards (Miguelle, 2026-12-14): none is blue to start with. A card turns
// brand blue, with white words and a cyan icon, while it's pointed at, or
// when it's tapped on a phone (tapping another card moves the blue).
// "use client" because the tapped card is remembered in the browser.
//
// Backdrop (Miguelle, 2026-12-14: "looks a little plain"): faint pieces of
// what the editor does, drawn as outlines around the edges: a browser
// window, a phone, color swatches, a pointer and a check sticker, plus the
// outlined word "INCLUDED" (like "STEPS" in How it works) and dot patches.

export default function Included() {
  const [tapped, setTapped] = useState<number | null>(null);
  const points = [
    {
      icon: Eye,
      title: "See it as you type",
      text: "Change your words and photos in simple boxes, or click right on the page and type.",
    },
    { icon: Smartphone, title: "Looks right on phones", text: "Your page fits phones, tablets and computers by itself." },
    {
      icon: Palette,
      title: "Your colors and fonts",
      text: "Pick your brand color and a font style. Your text stays easy to read on any color.",
    },
    { icon: EyeOff, title: "Hide what you don't need", text: "No reviews yet? Turn that part off, and turn it back on later." },
    {
      icon: ImageDown,
      title: "Photos made web-ready",
      text: "Upload straight from your phone. Studio resizes your photos so your page loads fast.",
    },
    {
      icon: ShieldCheck,
      title: "Checks before you publish",
      text: "Studio stops you from going live with sample details, like a placeholder phone number.",
    },
  ];

  return (
    <div className="mt-16 sm:mt-20">
      {/* Miguelle's wave in and out of the band (2026-12-14). */}
      <HeroWave flip />
      {/* Full width, edge to edge like the hero (Miguelle, 2026-12-14). */}
      <section
        aria-labelledby="included-title"
        className="scheme-night night-band relative isolate overflow-clip"
      >
        <Backdrop />
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
          <SectionHeading
            id="included-title"
            eyebrow="What you get"
            title={
              <>
                Everything you need, <span className="text-accent dark:text-pop">nothing you don&rsquo;t</span>
              </>
            }
            text="Every template comes with the same easy editor, whatever your business."
          />
          <ul role="list" className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {points.map(({ icon: Icon, title, text }, index) => (
              <li
                key={title}
                data-lit={tapped === index ? "" : undefined}
                onClick={() => setTapped(tapped === index ? null : index)}
                className="group rounded-3xl border border-line bg-panel p-7 transition-[background-color,border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-transparent hover:bg-accent hover:shadow-[0_24px_60px_-16px_rgb(11_60_255/0.7)] data-lit:-translate-y-1 data-lit:border-transparent data-lit:bg-accent data-lit:shadow-[0_24px_60px_-16px_rgb(11_60_255/0.7)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="grid size-14 place-items-center rounded-2xl bg-accent text-white transition-colors duration-300 group-hover:bg-linear-to-r group-hover:from-[#0077c2] group-hover:to-accent group-data-lit:bg-linear-to-r group-data-lit:from-[#0077c2] group-data-lit:to-accent">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="mt-6 font-display text-xl font-extrabold tracking-tight transition-colors duration-300 group-hover:text-white group-data-lit:text-white">
                  {title}
                </h3>
                <p className="mt-3 text-fg-muted transition-colors duration-300 group-hover:text-white/90 group-data-lit:text-white/90">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <HeroWave />
    </div>
  );
}

// Decoration only (aria-hidden). Most pieces sit in the side margins and only
// show on wide screens, so they never crowd the cards on a phone.
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <svg viewBox="0 0 1300 190" className="absolute top-6 left-1/2 w-[min(1300px,170%)] -translate-x-1/2">
        <text
          x="650"
          y="160"
          textAnchor="middle"
          fontFamily="var(--font-orbitron)"
          fontSize="180"
          fontWeight="800"
          fill="none"
          stroke="var(--color-signal)"
          strokeOpacity="0.12"
          strokeWidth="2"
        >
          INCLUDED
        </text>
      </svg>

      <div className="dot-patch absolute top-[38%] -left-10 size-80" />
      <div className="dot-patch absolute -right-10 bottom-10 size-80" />

      {/* A browser window, tilted, top left. */}
      <div className="absolute top-[30%] left-[-3%] hidden w-56 -rotate-8 rounded-2xl border-2 border-signal/25 bg-panel/40 xl:block">
        <div className="flex gap-1.5 border-b-2 border-signal/20 px-3 py-2.5">
          <span className="size-2.5 rounded-full bg-accent/40" />
          <span className="size-2.5 rounded-full bg-pop/60" />
          <span className="size-2.5 rounded-full bg-signal/30" />
        </div>
        <div className="grid gap-2 p-4">
          <span className="h-3 w-3/4 rounded-full bg-signal/25" />
          <span className="h-2 w-full rounded-full bg-signal/15" />
          <span className="h-2 w-5/6 rounded-full bg-signal/15" />
          <span className="mt-2 h-6 w-20 rounded-full bg-accent/30" />
        </div>
      </div>

      {/* A phone, tilted the other way, right side. */}
      <div className="absolute top-[22%] right-[-1%] hidden h-64 w-32 rotate-10 rounded-[1.75rem] border-2 border-signal/25 bg-panel/40 p-2.5 xl:block">
        <span className="mx-auto block h-1.5 w-10 rounded-full bg-signal/25" />
        <span className="mt-3 block h-20 rounded-xl bg-accent/20" />
        <span className="mt-3 block h-2 w-4/5 rounded-full bg-signal/20" />
        <span className="mt-2 block h-2 w-3/5 rounded-full bg-signal/15" />
        <span className="mt-4 block h-5 w-16 rounded-full bg-pop/50" />
      </div>

      {/* Color swatches, like the brand color picker. */}
      <div className="absolute bottom-[14%] left-[3%] hidden rotate-6 gap-2 rounded-2xl border-2 border-signal/20 bg-panel/50 p-2.5 lg:flex">
        <span className="size-8 rounded-lg bg-accent/70" />
        <span className="size-8 rounded-lg bg-pop/70" />
        <span className="size-8 rounded-lg bg-[#ff7a59]/60" />
        <span className="size-8 rounded-lg bg-[#16a34a]/50" />
      </div>

      {/* A pointer clicking, near the swatches. */}
      <svg viewBox="0 0 24 24" className="absolute bottom-[10%] left-[11%] hidden size-9 -rotate-12 text-accent/60 lg:block">
        <path d="M5 3l14 7-6 2-2 6z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>

      {/* A round "check" sticker, bottom right. */}
      <span className="absolute right-[6%] bottom-[22%] hidden size-16 -rotate-12 place-items-center rounded-full bg-brand-gradient text-white shadow-lg lg:grid">
        <svg viewBox="0 0 24 24" className="size-8">
          <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>

      <span className="absolute top-[16%] left-[12%] hidden size-10 rotate-12 rounded-xl bg-pop/60 md:block" />
      <span className="absolute top-[12%] right-[14%] size-6 rotate-45 rounded-md bg-accent/50" />
      <span className="absolute right-[18%] bottom-[6%] hidden size-24 rounded-full border-10 border-accent/12 md:block" />
      <svg viewBox="0 0 24 24" className="absolute bottom-[30%] left-[1.5%] hidden size-8 text-signal/45 md:block">
        <path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
