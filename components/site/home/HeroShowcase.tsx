"use client"; // it remembers which trade is chosen and listens for clicks and keys

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, SprayCan, Truck } from "lucide-react";
import type { ShowcaseItem } from "@/components/site/home/Hero";
import HeroPeeks from "@/components/site/home/HeroPeeks";

// The big picture under the homepage hero's buttons, with the row of trade
// tabs above it (Miguelle, 2026-12-24). The only part of the hero that runs
// in the browser; the wording and the list of pictures live in Hero.tsx.
//
// - One large, real screenshot. No drawn phone or browser around it: just
//   10px corners and a soft shadow (.showcase-frame in app/globals.css).
// - The tabs really work: pressing one swaps the picture. The new picture
//   rises over the old one from the bottom edge, the same direction as the
//   buttons' hover color (.showcase-shot in app/globals.css).
// - Nothing changes by itself. The picture only changes when a visitor
//   presses a tab, so no pause button is needed.
// - In plain HTML/JS this would be three <img> tags stacked on top of each
//   other and a script that toggles a class. Here "state" holds which one is
//   on top, and React rewrites the attributes when it changes.
//
// The tabs follow the standard pattern for tabs (role="tablist" / "tab" /
// "tabpanel"), so a screen reader says "Moving, tab, 2 of 3, selected":
// - Left / Right arrows move to the next tab and choose it at once.
// - Home / End jump to the first / last tab.
// - The Tab key leaves the row and goes on to the link under the picture,
//   or to the picture area itself when there is no link.
//
// Only the first picture is in the page when it opens. The other two are
// added once the page has finished loading (or as soon as someone points at
// the tabs), so they never slow down the first screen.
//
// With JavaScript switched off the tabs can't work, so they are not shown
// ("noscript:hidden" on the row): the first picture, its caption and its
// link stand alone, and nothing looks pressable without working.

// Tailwind finds classes by reading files as text, so each class is written
// out in full here.
// Every tab: 44px tall (a comfortable tap target), 8px corners inside the
// tray's 10px. The weight never changes, so choosing one doesn't nudge its
// neighbours. Three sizes, so the row always has room at both sides: small on
// phones, with the icons from 424px (the largest phones), full size from 480px. (Full
// size used to start at 400px and ran off the screen of large iPhones;
// Miguelle, 2026-12-24.) Written in rem, so the points move along if a visitor
// has set a larger text size in their browser.
const tabBase =
  "relative isolate h-11 overflow-hidden rounded-lg px-2.5 text-[0.8125rem] font-semibold whitespace-nowrap " +
  "transition-colors duration-300 motion-reduce:transition-none " +
  "min-[26.5rem]:px-3 min-[26.5rem]:text-sm min-[30rem]:px-5 min-[30rem]:text-[0.9375rem]";

// The chosen tab: a solid navy shape with white words (18.9:1). Navy and not
// the gradient: the gradient is kept for the main button and the headline.
// "forced-colors:" is Windows high-contrast mode, which throws away a page's
// own background colors. There the chosen tab asks for the system's own
// "selected" colors (Highlight and HighlightText), so it still looks different
// from the others. "forced-color-adjust-none" lets this one tab keep those two
// colors; without it the browser paints a white box behind the white word.
// None of this changes anything for everyone else.
const tabChosen =
  "bg-fg text-white " +
  "forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]";

// The other tabs: quiet gray words (about 7:1 on the tray). On hover or
// keyboard focus a pale blue layer rises from the bottom, like the site's
// buttons (see components/ui/Button.tsx for how "after:" does it), and the
// words turn blue (about 5.9:1 on the pale blue).
const tabIdle =
  "text-fg-muted hover:text-accent focus-visible:text-accent " +
  "after:absolute after:inset-0 after:-z-10 after:origin-bottom after:scale-y-0 after:bg-accent-soft " +
  "after:transition-transform after:duration-500 after:ease-in-out " +
  "hover:after:scale-y-100 focus-visible:after:scale-y-100 motion-reduce:after:transition-none";

// The little picture beside each trade's name.
const icons: Record<string, typeof Leaf> = { cleaning: SprayCan, moving: Truck, landscaping: Leaf };

export default function HeroShowcase({ items }: { items: ShowcaseItem[] }) {
  // "active" is the chosen TAB. "shown" is the PICTURE on top, with its
  // caption. They are the same number almost always; they differ only for a
  // moment on a very slow connection, while the chosen picture is still
  // downloading (the tab turns navy at once, the picture follows).
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  // The picture being covered while the new one rises; null when nothing is changing.
  const [previous, setPrevious] = useState<number | null>(null);
  // Which pictures have finished downloading.
  const [loaded, setLoaded] = useState<boolean[]>(() => items.map(() => false));

  // Are the second and third pictures in the page yet? Not when it opens:
  // only the first one is needed for the first screen.
  const [extras, setExtras] = useState(false);

  // The three tab buttons, so the arrow keys can move the keyboard focus.
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Add the other two pictures once the page itself has finished loading, so
  // they download in the quiet moment afterwards and are ready before a tab
  // is pressed. (useEffect runs in the browser, after the page is drawn.)
  useEffect(() => {
    const add = () => setExtras(true);
    if (document.readyState === "complete") {
      // Already finished, e.g. a visitor arriving from another page of the site.
      const timer = window.setTimeout(add, 0);
      return () => window.clearTimeout(timer);
    }
    window.addEventListener("load", add, { once: true });
    return () => window.removeEventListener("load", add);
  }, []);

  // Put a picture on top.
  function show(index: number) {
    if (index === shown) return;
    // A visitor who asked for less motion gets an instant swap. Then there is
    // no animation whose ending would clear "previous", so don't set it.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPrevious(still ? null : shown);
    setShown(index);
  }

  // A tab was pressed (or reached with the arrow keys).
  function choose(index: number) {
    if (index === active) return; // pressing the chosen tab does nothing
    setActive(index);
    // Not downloaded yet? The picture changes the moment it arrives (pictureLoaded).
    if (loaded[index]) show(index);
  }

  function pictureLoaded(index: number) {
    setLoaded((list) => list.map((done, i) => (i === index ? true : done)));
    if (index === active) show(index); // the visitor was waiting for this one
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const last = items.length - 1;
    // Count from the tab the keyboard is on. That is the chosen tab almost
    // always, but a screen reader can put the focus on another one.
    const focused = tabs.current.indexOf(event.target as HTMLButtonElement);
    const from = focused === -1 ? active : focused;
    let next: number;
    if (event.key === "ArrowRight") next = from === last ? 0 : from + 1;
    else if (event.key === "ArrowLeft") next = from === 0 ? last : from - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return; // Enter and Space already press a button; every other key is left alone
    event.preventDefault(); // Home / End would otherwise scroll the page
    choose(next);
    tabs.current[next]?.focus();
  }

  const current = items[shown];

  return (
    <div className="mt-10">
      {/* The tray of tabs. "noscript:hidden" is display: none inside
          @media (scripting: none): not shown when JavaScript is off.
          data-reveal-follow: it appears right after the hero's buttons, with
          the rest of the hero, instead of waiting until it has scrolled into
          view itself (components/motion/ScrollMotion.tsx). */}
      <div data-reveal="rise" data-reveal-follow className="flex justify-center noscript:hidden">
        <div
          role="tablist"
          aria-label="Example websites by trade"
          onKeyDown={onKeyDown}
          // Someone is about to use the tabs before the page finished
          // loading: fetch the other pictures now.
          onPointerEnter={() => setExtras(true)}
          onFocus={() => setExtras(true)}
          // With very large text the tabs go onto a second line instead of off the screen.
          className="inline-flex max-w-full flex-wrap justify-center gap-1 rounded-panel bg-soft p-1"
        >
          {items.map((item, index) => {
            const chosen = index === active;
            const Icon = icons[item.id];
            return (
              <button
                key={item.id}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`showcase-tab-${item.id}`}
                aria-selected={chosen}
                aria-controls="showcase-panel"
                // Only the chosen tab is a Tab-key stop; the arrows reach the others.
                tabIndex={chosen ? 0 : -1}
                onClick={() => choose(index)}
                className={`${tabBase} ${chosen ? tabChosen : tabIdle}`}
              >
                <span className="flex h-full items-center justify-center gap-2">
                  {/* Left out under 400px, where the row needs every pixel. */}
                  {Icon && <Icon aria-hidden="true" className="hidden size-4 min-[26.5rem]:block" />}
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* The picture and its caption. With no link under it, the area itself
          is a Tab-key stop, so a keyboard always has somewhere to land.
          - It is named after the picture it is showing right now, and says
            "busy" for the moment a newly chosen picture is still downloading.
          - data-reveal-follow: like the tabs, it appears with the rest of the
            hero, right after the tabs. On a short laptop screen its top edge
            sits at the very bottom of the window, and it would otherwise stay
            blank until the first scroll. */}
      <div
        role="tabpanel"
        id="showcase-panel"
        aria-labelledby={`showcase-tab-${current.id}`}
        aria-busy={active !== shown}
        tabIndex={current.link ? undefined : 0}
        data-reveal="card"
        data-reveal-follow
        // From 768px the picture is a little narrower, to leave room for the peeking websites.
        className="mx-auto mt-4 sm:mt-5 md:w-[84%] md:max-w-5xl"
      >
        {/* "relative isolate": the box the two peeking websites are placed
            against, and what keeps them behind the picture. */}
        <div className="relative isolate">
          <HeroPeeks items={items} shown={shown} ready={extras} onChoose={choose} />
          {/* data-scrub="grow": a little smaller at first, full size as the
              page scrolls (components/motion/ScrollMotion.tsx). On phones
              "-mx-1" lets the picture sit 4px closer to the screen edges. */}
          <div data-scrub="grow" className="-mx-1 sm:mx-0">
            {/* aspect-[16/10] keeps the picture's space before it has loaded, so
                nothing jumps. All three pictures sit in the same spot. */}
            <div className="showcase-frame grid aspect-[16/10] grid-cols-1 overflow-hidden rounded-panel bg-soft">
              {items.map((item, index) => {
                const state = index === shown ? "active" : index === previous ? "leaving" : "idle";
                // "Rising" only after a tab press, never when the page first opens.
                const rising = state === "active" && previous !== null;
                return (
                  <div
                    key={item.id}
                    className="showcase-shot"
                    data-state={state}
                    data-animate={rising ? "" : undefined}
                    // Only the picture on top is read out by a screen reader.
                    aria-hidden={state !== "active"}
                    // The rise has finished: the covered picture can go.
                    onAnimationEnd={rising ? () => setPrevious(null) : undefined}
                  >
                    {/* The first picture is always here. The other two join
                        once the page has loaded (see "extras" above). */}
                    {(index === 0 || extras) && (
                      <Image
                        src={item.src}
                        alt={item.alt}
                        width={1600}
                        height={1000}
                        // "sizes" tells the browser how wide the picture is
                        // shown, so it can pick a file of the right size. On
                        // wide screens it is shown narrower than this, but
                        // 1600px is written here on purpose: the browser then
                        // takes the picture at its full 1600px and shrinks it
                        // once. A smaller ready-made file would be shrunk
                        // twice (once by Next.js, once by the browser), which
                        // left the small text in the screenshot fuzzy.
                        sizes="(min-width: 1280px) 1600px, (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2rem)"
                        // The first picture is the largest thing on the first
                        // screen: fetch it first. The other two are fetched as
                        // soon as they are added, at low priority.
                        preload={index === 0}
                        loading={index === 0 ? undefined : "eager"}
                        fetchPriority={index === 0 ? undefined : "low"}
                        onLoad={() => pictureLoaded(index)}
                        className="h-full w-full object-cover object-top"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* What the picture is, and a link when it is a template that can
            really be opened. The reserved height (min-h) stops the lines
            below from jumping when the link comes and goes. On phones it is
            exactly two lines of words plus the link (84px), no more, so a
            picture with no link doesn't leave a big empty gap. */}
        <div className="mt-3 flex min-h-21 flex-col items-center gap-x-6 text-center text-sm text-fg-muted sm:min-h-11 sm:flex-row sm:justify-between sm:text-left">
          <p>{current.caption}</p>
          {current.link && (
            <Link
              href={current.link.href}
              className="inline-flex h-11 items-center gap-1.5 font-semibold text-accent underline-offset-4 hover:underline"
            >
              {current.link.label}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
