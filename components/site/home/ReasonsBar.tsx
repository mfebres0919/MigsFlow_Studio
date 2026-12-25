"use client"; // the pause button needs the browser

import { useState } from "react";
import { Eye, Images, Pause, PenLine, Play, Rocket, Smartphone, Type } from "lucide-react";

// The moving band under the hero's picture (Miguelle, 2026-12-24: "almost
// like a trust bar that's moving in a carousel-like fashion"): short reasons
// in large type, each with a gradient icon, MigsFlow's slanted strokes in
// between. It runs from edge to edge and fades out at both sides.
//
// How the loop works: the list is there twice, side by side, and the pair
// slides left by exactly one list's width, which lands the second where the
// first began (".reasons-track" in app/globals.css). The second is hidden
// from screen readers so nothing is read twice.
//
// It moves by itself, so it can be stopped (WCAG 2.2.2): the small button,
// or resting the mouse on it. With reduced motion it stands still and wraps
// onto as many lines as it needs.
//
// Only things Studio really does. No made-up numbers or ratings.

const reasons = [
  { icon: Type, light: "No code", bold: "needed" },
  { icon: Eye, light: "See it", bold: "as you type" },
  { icon: Smartphone, light: "Right on", bold: "phones too" },
  { icon: Images, light: "Your words,", bold: "your photos" },
  { icon: Rocket, light: "Publish when", bold: "you’re ready" },
  { icon: PenLine, light: "Change it", bold: "any time" },
];

export default function ReasonsBar() {
  const [paused, setPaused] = useState(false);

  return (
    <div data-reveal="fade" className="relative left-1/2 mt-12 w-screen -translate-x-1/2 sm:mt-16">
      <div data-paused={paused ? "" : undefined} className="reasons-window border-y border-line py-5 sm:py-7">
        <div className="reasons-track">
          {[false, true].map((isCopy) => (
            <ul key={String(isCopy)} role="list" aria-hidden={isCopy} aria-label={isCopy ? undefined : "Why Studio"} className="reasons-list">
              {reasons.map(({ icon: Icon, light, bold }) => (
                <li key={bold} className="flex shrink-0 items-center gap-4 font-heading text-[1.375rem] tracking-tight whitespace-nowrap sm:gap-5 sm:text-[2rem]">
                  <span aria-hidden="true" className="bg-brand-gradient grid size-11 place-items-center rounded-control text-white shadow-[0_10px_22px_-10px_rgb(11_60_255/0.65)] sm:size-14">
                    <Icon className="size-5 sm:size-7" strokeWidth={1.9} />
                  </span>
                  <span>
                    {light} <strong className="font-bold">{bold}</strong>
                  </span>
                  <span aria-hidden="true" className="flow-mark mx-3 text-[1.4em] sm:mx-6" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-pressed={paused}
        onClick={() => setPaused(!paused)}
        className="absolute right-3 -bottom-5 grid size-10 place-items-center rounded-control border border-line bg-white text-fg-muted transition-colors duration-300 hover:border-accent hover:text-accent motion-reduce:hidden sm:right-6"
      >
        <span className="sr-only">{paused ? "Play the moving band" : "Pause the moving band"}</span>
        {paused ? <Play aria-hidden="true" className="size-4" /> : <Pause aria-hidden="true" className="size-4" />}
      </button>
    </div>
  );
}
