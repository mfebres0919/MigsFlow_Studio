"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LayoutTemplate, Pause, PenLine, Play, Rocket } from "lucide-react";
import SectionHeading from "@/components/marketing/landing/SectionHeading";

// "How it works": the three steps from browsing to a live website.
//
// Redesign (Miguelle, 2026-12-14: "more personality"): slanted cards that
// climb from left to right, each with a brand-blue shape tucked behind it.
// The highlight moves 1 → 2 → 3 → 1 every 3.5 seconds and the highlighted
// card is the big one. On phones one card shows at a time and slides.
//
// Moving on its own is an agreed exception to the "no looping decoration"
// rule, so it follows WCAG 2.2.2 (Pause, Stop, Hide):
//   - a pause/play button,
//   - it holds still while the pointer is over it, a finger is on it, or
//     keyboard focus is inside it,
//   - it only runs while the section is on screen,
//   - with "reduce motion" turned on it starts paused (Play still works).
//
// "use client": this part keeps state (which step is lit) and listens to the
// browser, so it runs in the browser. In plain HTML terms it's the page's
// script.js for this section.

const STEP_TIME = 3500; // milliseconds each step stays highlighted (Miguelle)

// Reads the visitor's "reduce motion" setting and follows it if it changes.
const calmQuery = "(prefers-reduced-motion: reduce)";
function watchCalm(onChange: () => void) {
  const query = window.matchMedia(calmQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

type HowItWorksProps = {
  /** The optional hosting price, e.g. "$25". From the data doorway, never typed in. */
  hostingPrice: string;
};

// Tailwind needs full class names written out, so the phone slide position
// is picked from this list instead of being built from the number.
const slidePosition = [
  "translate-x-0",
  "-translate-x-full",
  "-translate-x-[200%]",
];

// On wider screens the cards climb: step 1 lowest, step 3 highest.
const climb = ["md:translate-y-12", "md:translate-y-6", "md:translate-y-0"];

export default function HowItWorks({ hostingPrice }: HowItWorksProps) {
  const steps = [
    {
      icon: LayoutTemplate,
      title: "Pick a design",
      text: "Look through the templates and try each one on a phone, tablet and computer screen before you buy.",
    },
    {
      icon: PenLine,
      title: "Add your details",
      text: "Type in your business name, services, photos and colors. You see your website change as you type.",
    },
    {
      icon: Rocket,
      title: "Go live",
      text: `Publish when it looks right. Host it with us for ${hostingPrice} a month, or take the files and host them anywhere.`,
    },
  ];

  const [active, setActive] = useState(0);
  const calm = useSyncExternalStore(
    watchCalm,
    () => window.matchMedia(calmQuery).matches,
    () => false,
  );
  // null until the visitor presses Pause or Play; until then, reduce motion decides.
  const [choice, setChoice] = useState<boolean | null>(null);
  const paused = choice ?? calm;
  const [held, setHeld] = useState(false); // pointer, finger or focus is inside
  const [onScreen, setOnScreen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const touchStart = useRef<number | null>(null);

  const running = !paused && !held && onScreen;

  // Only move while the section can be seen.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const watcher = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      {
        threshold: 0.3,
      },
    );
    watcher.observe(section);
    return () => watcher.disconnect();
  }, []);

  // Move to the next step after STEP_TIME. Starting over whenever the step
  // changes means a tapped dot or a swipe gets its full 3.5 seconds too.
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(
      () => setActive((step) => (step + 1) % steps.length),
      STEP_TIME,
    );
    return () => window.clearTimeout(timer);
  }, [running, active, steps.length]);

  function go(step: number) {
    setActive((step + steps.length) % steps.length);
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="how-title"
      className="relative isolate overflow-clip"
    >
      <Backdrop />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHeading
          id="how-title"
          eyebrow="How it works"
          title={
            <>
              Your website in three{" "}
              <span className="inline-block -rotate-2 rounded-full bg-brand-gradient px-[0.35em] text-white">
                simple
              </span>{" "}
              steps
            </>
          }
        />

        <div
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={(event) => {
            // Only let go when focus leaves the whole slideshow.
            if (!event.currentTarget.contains(event.relatedTarget))
              setHeld(false);
          }}
        >
          {/* Phones: a window one card wide. Wider screens: all three cards. */}
          <div
            className="-mx-4 mt-10 overflow-hidden px-4 pt-6 pb-10 md:mx-0 md:mt-14 md:overflow-visible md:px-0 md:pb-16"
            aria-live={paused ? "polite" : "off"}
            onTouchStart={(event) => {
              touchStart.current = event.touches[0].clientX;
              setHeld(true);
            }}
            onTouchEnd={(event) => {
              const start = touchStart.current;
              touchStart.current = null;
              setHeld(false);
              if (start === null) return;
              const distance = event.changedTouches[0].clientX - start;
              if (Math.abs(distance) > 40) go(active + (distance < 0 ? 1 : -1));
            }}
          >
            {/* An ordered list: the steps happen in this order. */}
            <ol
              className={`flex transition-transform duration-700 ease-out motion-reduce:transition-none md:grid md:translate-x-0 md:grid-cols-3 md:items-start md:gap-10 lg:gap-14 ${slidePosition[active]}`}
            >
              {steps.map(({ icon: Icon, title, text }, index) => {
                const lit = index === active;
                return (
                  <li
                    key={title}
                    aria-current={lit ? "step" : undefined}
                    className={`w-full shrink-0 px-3 transition-[visibility] duration-700 md:px-0 ${
                      lit ? "visible" : "invisible md:visible"
                    } ${climb[index]}`}
                  >
                    {/* The tilted card. Bigger when it's the highlighted step. */}
                    <div
                      className={`relative -rotate-2 transition-transform duration-500 ease-out motion-reduce:transition-none md:-rotate-3 ${
                        lit ? "md:scale-105" : "md:scale-95"
                      }`}
                    >
                      {/* The brand-blue shape behind the card: decoration only. */}
                      <span
                        aria-hidden="true"
                        className={`absolute inset-0 -translate-x-2.5 translate-y-2.5 rounded-[1.25rem] transition-colors duration-500 ${
                          lit ? "bg-accent" : "bg-accent/30"
                        }`}
                      />

                      <div
                        className={`relative flex min-h-64 flex-col overflow-hidden rounded-[1.25rem] border bg-panel p-7 transition-[border-color,box-shadow] duration-500 ${
                          lit
                            ? "border-accent shadow-xl shadow-accent/20"
                            : "border-line"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="bg-brand-gradient grid size-14 place-items-center rounded-2xl text-white">
                            <Icon aria-hidden="true" className="size-7" />
                          </span>
                          {/* The big step number is decoration: the list already says which step it is. */}
                          <span
                            aria-hidden="true"
                            className={`font-display text-5xl font-semibold ${
                              lit ? "text-brand-gradient" : "text-line-strong"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <p className="mt-6 text-sm font-semibold tracking-[0.14em] text-signal uppercase">
                          Step {index + 1}
                        </p>
                        <h3 className="mt-1 text-2xl font-semibold">{title}</h3>
                        <p className="mt-3 text-fg-muted">{text}</p>

                        {/* A thin bar that fills while this step is lit, so it's
                          clear the steps move on their own. Decoration only. */}
                        {lit && (
                          <span
                            aria-hidden="true"
                            key={`${active}-${running}`}
                            className={`absolute inset-x-0 bottom-0 h-1 origin-left bg-accent motion-reduce:hidden ${
                              running ? "animate-step-progress" : "scale-x-0"
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Controls: pause/play and one dot per step. */}
          <div
            className="flex items-center justify-center gap-4"
            role="group"
            aria-label="Steps slideshow"
          >
            <button
              type="button"
              onClick={() => setChoice(!paused)}
              className="grid size-11 place-items-center rounded-full border border-line-strong bg-panel text-fg transition-colors hover:border-accent hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              {paused ? (
                <Play aria-hidden="true" className="size-4" />
              ) : (
                <Pause aria-hidden="true" className="size-4" />
              )}
              <span className="sr-only">
                {paused ? "Play the steps" : "Pause the steps"}
              </span>
            </button>

            <div className="flex items-center gap-1">
              {steps.map(({ title }, index) => (
                <button
                  key={title}
                  type="button"
                  onClick={() => go(index)}
                  aria-current={index === active ? "true" : undefined}
                  className="group grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
                >
                  <span
                    aria-hidden="true"
                    className={`block h-2.5 rounded-full transition-all duration-300 ${
                      index === active
                        ? "w-8 bg-brand-gradient"
                        : "w-2.5 bg-line-strong group-hover:bg-signal"
                    }`}
                  />
                  <span className="sr-only">
                    Step {index + 1}: {title}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// What sits behind the cards so the section isn't empty (Miguelle,
// 2026-12-14): a soft blue glow, a giant outlined "STEPS", dot-grid
// patches, a dashed path linking the cards, and a few tilted shapes like
// Miguelle's card sketch. Decoration only, all still (nothing loops).
// The word is SVG text so contrast checkers don't read it as page text.
function Backdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <div className="absolute top-[58%] left-1/2 h-112 w-240 max-w-full -translate-1/2 rounded-full bg-accent/10 blur-3xl" />

      <svg
        viewBox="0 0 1100 190"
        className="absolute top-2 left-1/2 w-[min(1100px,150%)] -translate-x-1/2"
      >
        <text
          x="550"
          y="160"
          textAnchor="middle"
          fontFamily="var(--font-orbitron)"
          fontSize="190"
          fontWeight="800"
          fill="none"
          stroke="var(--color-signal)"
          strokeOpacity="0.13"
          strokeWidth="2"
        >
          STEPS
        </text>
      </svg>

      <div className="dot-patch absolute top-28 -left-6 size-72" />
      <div className="dot-patch absolute -right-8 bottom-6 size-80" />

      <svg
        viewBox="0 0 1200 160"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-[56%] mx-auto hidden h-40 w-full max-w-6xl md:block"
      >
        <path
          d="M40 140 C 300 150, 360 50, 600 90 S 950 10, 1160 40"
          fill="none"
          stroke="var(--color-signal)"
          strokeOpacity="0.4"
          strokeWidth="2"
          strokeDasharray="8 10"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <span className="absolute top-[34%] left-[4%] hidden size-16 rotate-12 rounded-2xl border-2 border-signal/30 md:block" />
      <span className="absolute top-[24%] right-[7%] hidden size-10 -rotate-12 rounded-xl bg-pop/70 md:block" />
      <span className="absolute right-[3%] bottom-[16%] hidden size-24 rounded-full border-10 border-accent/15 md:block" />
      <span className="absolute bottom-[12%] left-[9%] size-7 rotate-45 rounded-md bg-accent/60" />
      <svg
        viewBox="0 0 24 24"
        className="absolute top-[20%] left-[14%] hidden size-8 text-signal/50 md:block"
      >
        <path
          d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
