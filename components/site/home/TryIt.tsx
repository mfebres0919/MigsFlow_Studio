"use client"; // visitors pick, type and press things here

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowLeft, ArrowRight, Check, RotateCcw } from "lucide-react";
import gsap from "gsap";
import LiveSite from "@/components/site/home/LiveSite";
import { designs } from "@/components/site/home/try-it-designs";
import Button from "@/components/ui/Button";
import { clearPicks, HEADLINE_LIMIT, NAME_LIMIT, savePicks } from "@/lib/try-picks";

// The three steps of "How it works", done for real by the visitor
// (Miguelle, 2026-12-24): pick a design, type a name and choose a color, then
// press Publish. If they want to keep going, their choices wait for them in the
// editor after they create an account (lib/try-picks.ts). The website beside the controls is the actual template,
// changed live the same way Studio's editor does it (LiveSite.tsx). Nothing
// is saved or published, and the last step says so.
//
// Two ways to play it (Miguelle, 2026-12-24: no scrolling back and forth):
// - Computers (from 1024px): the website sits beside the controls and
//   changes live, all in one view.
// - Phones and tablets: a short quiz, one step on screen at a time, with the
//   website kept out of sight. Pressing Publish reveals it: it fills the
//   card and glides from top to bottom, then after five seconds shrinks to
//   the side and the two next steps appear beside and under it.
//
// Moving between the steps:
// - with a mouse, resting on a step opens it (after a blink, so passing over
//   one on the way to somewhere else doesn't);
// - clicking or tapping a step;
// - clicking or tapping a design opens step 2 by itself, after a moment to
//   see the choice land (Miguelle, 2026-12-24). Only a real click does this:
//   the arrow keys pick a design without jumping ahead, so keyboard users can
//   compare them first (WCAG 3.2.2);
// - the big "Next" button, on every screen;
// - the arrow buttons under it (phones and tablets: a back arrow beside it);
// - with a keyboard, Left / Right / Home / End, the standard keys for tabs.

const steps = ["Pick a design", "Make it yours", "Go live"];
const HOVER_WAIT = 140; // milliseconds a mouse must rest on a step
const PICK_WAIT = 650; // how long the chosen design shows before step 2 opens
const PUBLISH_TIME = 1600; // how long "Publishing…" takes
const REVEAL_TIME = 5000; // how long the finished website fills the card on phones and tablets

// Is the website beside the controls (a computer), or hidden until it's published?
const besideControls = () => window.matchMedia("(min-width: 64rem)").matches;

export default function TryIt() {
  const [step, setStep] = useState(0);
  const [designIndex, setDesignIndex] = useState(0);
  const [colorIndex, setColorIndex] = useState(0);
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [status, setStatus] = useState<"draft" | "publishing" | "reveal" | "live">("draft");
  // Phones and tablets only: the website has taken the controls' place.
  const revealed = status === "reveal" || status === "live";

  const design = designs[designIndex];
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const hover = useRef<number | undefined>(undefined);
  const picked = useRef<number | undefined>(undefined);
  const publishing = useRef<number | undefined>(undefined);
  const burst = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const besideTitle = useRef<HTMLHeadingElement>(null); // "Your site is live!" in the controls
  const revealTitle = useRef<HTMLHeadingElement>(null); // the same, next to the shrunken website

  // Tidy up the timers if the visitor leaves the page.
  useEffect(
    () => () => {
      window.clearTimeout(hover.current);
      window.clearTimeout(picked.current);
      window.clearTimeout(publishing.current);
    },
    [],
  );

  function onKeyDown(event: React.KeyboardEvent) {
    const last = steps.length - 1;
    const next = { ArrowRight: step === last ? 0 : step + 1, ArrowLeft: step === 0 ? last : step - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next);
    tabs.current[next]?.focus();
  }

  function goTo(index: number) {
    window.clearTimeout(picked.current); // the visitor moved on their own
    setStep(index);
    // On phones and tablets a step's controls and the website share one place,
    // so opening a step puts the website away again.
    if (revealed && !besideControls()) change(() => {});
  }

  // One step forward, from "Next" or from choosing a design. The keyboard's
  // place moves to the new step's tab, because what was just pressed is gone.
  function goForward(index: number) {
    goTo(index);
    tabs.current[index]?.focus({ preventScroll: true });
    // If the top of the card is scrolled out of sight, bring it back.
    if (card.current && card.current.getBoundingClientRect().top < 0) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.current.scrollIntoView({ behavior: still ? "instant" : "smooth", block: "start" });
    }
  }

  // A design was clicked or tapped (also the one that is already chosen).
  function onDesignClick(event: React.MouseEvent) {
    // Arrow keys "click" the hidden radio button itself; a mouse or finger
    // lands on the picture or the name. Only those move on.
    if (event.target instanceof HTMLInputElement) return;
    window.clearTimeout(picked.current);
    picked.current = window.setTimeout(() => goForward(1), PICK_WAIT);
  }

  // Changing anything after publishing makes it a draft again, as in Studio.
  function change(action: () => void) {
    action();
    window.clearTimeout(publishing.current);
    setStatus("draft");
  }

  function publish() {
    if (status !== "draft") return;
    setStatus("publishing");
    publishing.current = window.setTimeout(() => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (besideControls() || still) {
        setStatus("live");
      } else {
        setStatus("reveal");
        // Bring the card's top into view, in case the page is scrolled past it.
        card.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        publishing.current = window.setTimeout(() => setStatus("live"), REVEAL_TIME);
      }
      // Kept in this browser, for "Keep building this one".
      savePicks({ templateId: design.id, name: name.trim(), headline: headline.trim(), brand: design.colors[colorIndex].brand });
      celebrate();
    }, PUBLISH_TIME);
  }

  // The Publish button is gone once the site is live, so the keyboard's place
  // moves to the good news instead of getting lost.
  useEffect(() => {
    if (status !== "live") return;
    (besideControls() ? besideTitle : revealTitle).current?.focus({ preventScroll: true });
  }, [status]);

  function startOver() {
    clearPicks();
    change(() => {
      setName("");
      setHeadline("");
      setColorIndex(0);
      setDesignIndex(0);
    });
    setStep(0);
    tabs.current[0]?.focus({ preventScroll: true });
  }

  // What to do next, once the site is live.
  const nextSteps = (
    <>
      <Button look="site" href={`/signup?next=${encodeURIComponent(`/dashboard/try/${design.id}`)}`}>
        Keep building this one
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
      {/* Glides down to the next section on this page (Templates.tsx). */}
      <Button look="site" variant="secondary" href="#templates">
        See more designs
        <ArrowDown aria-hidden="true" className="size-4" />
      </Button>
    </>
  );

  // A short burst of MigsFlow's slanted strokes over the website.
  function celebrate() {
    if (!burst.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      burst.current.children,
      { x: 0, y: 0, scale: 0, rotate: 20, autoAlpha: 1 },
      {
        x: () => gsap.utils.random(-320, 320),
        y: () => gsap.utils.random(-220, 180),
        scale: () => gsap.utils.random(0.7, 1.5),
        rotate: () => gsap.utils.random(-120, 160),
        duration: 1.5,
        ease: "power3.out",
        stagger: 0.015,
      },
    );
    gsap.to(burst.current.children, { autoAlpha: 0, duration: 0.6, delay: 1.1 });
  }

  const arrow =
    "grid size-11 place-items-center rounded-control border border-line-strong text-fg transition-colors duration-300 hover:border-accent hover:bg-accent-soft hover:text-accent aria-disabled:cursor-default aria-disabled:border-line aria-disabled:bg-transparent aria-disabled:text-fg-muted/50";

  // Each step's controls share one spot. The box around them is always as tall
  // as the open step's, and glides to its new height when the step (or what is
  // in it) changes, so there is never an empty gap (Miguelle, 2026-12-24).
  // Everything below it moves along smoothly.
  const controls = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = controls.current;
    const open = box?.children[step];
    if (!box || !open) return;
    const fit = () => box.style.setProperty("height", `${(open as HTMLElement).offsetHeight}px`);
    const watcher = new ResizeObserver(fit);
    watcher.observe(open);
    return () => watcher.disconnect();
  }, [step]);

  const panel = (index: number) => ({
    role: "tabpanel",
    id: `try-panel-${index}`,
    "aria-labelledby": `try-tab-${index}`,
    className: `[grid-area:1/1] self-start transition-[opacity,translate,visibility] duration-400 ease-out motion-reduce:transition-none ${
      // Once the website is revealed on phones and tablets, the folded-away
      // controls must not be reachable with the Tab key.
      index === step ? `visible translate-y-0 opacity-100 delay-100 ${revealed ? "max-lg:invisible" : ""}` : "invisible translate-y-3 opacity-0"
    }`,
  });

  return (
    <div ref={card} className="mt-10 scroll-mt-4 sm:mt-14">
      {/* The three steps */}
      <div role="tablist" aria-label="The three steps" onKeyDown={onKeyDown} className="grid grid-cols-3 gap-1.5 sm:gap-3">
        {steps.map((title, index) => {
          const chosen = index === step;
          return (
            <button
              key={title}
              ref={(element) => {
                tabs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`try-tab-${index}`}
              aria-selected={chosen}
              aria-controls={`try-panel-${index}`}
              tabIndex={chosen ? 0 : -1}
              onClick={() => goTo(index)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse") return;
                hover.current = window.setTimeout(() => goTo(index), HOVER_WAIT);
              }}
              onPointerLeave={() => window.clearTimeout(hover.current)}
              className={`flex flex-col items-center gap-2 rounded-t-panel px-2 py-3 text-center font-heading text-sm leading-tight font-semibold transition-colors duration-500 focus-visible:-outline-offset-4 sm:flex-row sm:gap-3 sm:px-5 sm:py-4 sm:text-left sm:text-lg ${
                chosen ? "bg-white text-fg" : "bg-[#0051b5] text-white hover:bg-[#00459c] focus-visible:outline-white"
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-lg text-base sm:size-9 ${chosen ? "bg-brand-gradient text-white" : "bg-[#1a68cf]"}`}
              >
                {index + 1}
              </span>
              {title}
            </button>
          );
        })}
      </div>

      <div className="rounded-b-panel bg-white p-4 text-fg sm:p-7 lg:grid lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8">
        {/* The controls. On phones and tablets they fold away (a grid row
            closing to 0fr) as the finished website unfolds in their place. */}
        <div
          className={`grid transition-[grid-template-rows,opacity,visibility] duration-700 ease-[cubic-bezier(0.5,0,0.15,1)] motion-reduce:transition-none lg:visible lg:grid-rows-[1fr] lg:opacity-100 ${
            revealed ? "invisible grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]"
          }`}
        >
        <div className="flex min-h-0 flex-col justify-between gap-6 max-lg:overflow-hidden max-lg:-m-1 max-lg:p-1">
          <div ref={controls} className="grid items-start transition-[height] duration-600 ease-[cubic-bezier(0.5,0,0.15,1)] motion-reduce:transition-none">
            <div {...panel(0)}>
              <fieldset>
                <legend className="text-fg-muted">
                  Which one feels like you?<span className="max-lg:hidden"> Choose it and it opens here.</span>
                </legend>
                <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-1">
                  {designs.map((item, index) => (
                    <label
                      key={item.id}
                      onClick={onDesignClick}
                      className="group cursor-pointer rounded-panel border-2 border-line p-2 transition-colors duration-300 hover:border-accent/50 has-checked:border-accent has-checked:bg-accent-soft has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                    >
                      <input
                        type="radio"
                        name="try-design"
                        className="sr-only"
                        checked={index === designIndex}
                        onChange={() =>
                          change(() => {
                            setDesignIndex(index);
                            setColorIndex(0);
                          })
                        }
                      />
                      <Image src={item.picture} alt="" width={1200} height={750} sizes="280px" className="aspect-[16/9] w-full rounded-md object-cover object-top max-lg:hidden" />
                      {/* Phones and tablets: the design as it looks on a phone. */}
                      <Image src={item.phonePicture} alt="" width={520} height={1125} sizes="(min-width: 640px) 300px, 42vw" className="aspect-[520/1010] w-full rounded-md object-cover object-top sm:aspect-[4/5] lg:hidden" />
                      <span className="mt-2 flex items-center justify-between px-1 text-[0.9375rem] font-semibold">
                        {item.name}
                        <Check aria-hidden="true" strokeWidth={3} className="size-4 text-accent opacity-0 group-has-checked:opacity-100" />
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div {...panel(1)}>
              <label htmlFor="try-name" className="font-semibold">
                Your business name
              </label>
              <input
                id="try-name"
                type="text"
                autoComplete="off"
                maxLength={NAME_LIMIT}
                value={name}
                placeholder={design.name}
                onChange={(event) => change(() => setName(event.target.value))}
                className="mt-2 h-12 w-full rounded-control border border-line-strong bg-white px-3.5 text-base text-fg placeholder:text-fg-muted"
              />

              <label htmlFor="try-headline" className="mt-5 block font-semibold">
                Your headline
              </label>
              <textarea
                id="try-headline"
                rows={2}
                maxLength={HEADLINE_LIMIT}
                value={headline}
                placeholder={design.sampleHeadline}
                onChange={(event) => change(() => setHeadline(event.target.value.replace(/\n/g, " ")))}
                className="mt-2 block w-full resize-none rounded-control border border-line-strong bg-white px-3.5 py-2.5 text-base text-fg placeholder:text-fg-muted"
              />
              <p className="mt-2 text-sm text-fg-muted max-lg:hidden">The website changes as you type.</p>

              <fieldset className="mt-5">
                <legend className="font-semibold">Your color</legend>
                <div className="mt-3 flex flex-wrap gap-3">
                  {design.colors.map((color, index) => (
                    <label
                      key={color.name}
                      className="cursor-pointer rounded-[0.8rem] border-2 border-transparent p-1 transition-colors duration-300 hover:border-line has-checked:border-fg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                    >
                      <input
                        type="radio"
                        name="try-color"
                        className="sr-only"
                        checked={index === colorIndex}
                        onChange={() => change(() => setColorIndex(index))}
                      />
                      <span className="sr-only">{color.name}</span>
                      <span aria-hidden="true" className={`grid size-9 place-items-center rounded-lg ${color.swatch}`}>
                        {index === colorIndex && <Check strokeWidth={3} className={`size-4 ${design.darkText ? "text-[#0b1020]" : "text-white"}`} />}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div {...panel(2)}>
              {status === "live" ? (
                <>
                  <span className="bg-brand-gradient grid size-12 place-items-center rounded-control text-white motion-safe:animate-rise">
                    <Check aria-hidden="true" strokeWidth={3} className="size-6" />
                  </span>
                  <h3 ref={besideTitle} tabIndex={-1} className="mt-4 font-heading text-heading outline-none">
                    Your site is live!
                  </h3>
                  <p className="mt-2 text-fg-muted">
                    This was just practice. Want it for real? Keep building it with a free account.
                  </p>
                  <div className="mt-5 grid gap-2.5">
                    {nextSteps}
                    <Button look="site" variant="ghost" onClick={startOver}>
                      <RotateCcw aria-hidden="true" className="size-4" />
                      Start over
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-heading text-heading">
                    <span className="max-lg:hidden">Happy with it?</span>
                    <span className="lg:hidden">Ready to see it?</span>
                  </h3>
                  <p className="mt-2 text-fg-muted">One button puts it online. You can come back and change anything, any time.</p>
                  <div className="mt-5 grid">
                    <Button look="site" onClick={publish} aria-disabled={status === "publishing"}>
                      {status === "publishing" ? "Publishing…" : "Publish and see my site"}
                    </Button>
                  </div>
                  <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-raised">
                    <div
                      className={`bg-brand-gradient h-full w-full origin-left rounded-full ${
                        status === "publishing" ? "scale-x-100 transition-transform duration-1500 ease-in-out motion-reduce:transition-none" : "scale-x-0"
                      }`}
                    />
                  </div>
                  <p className="mt-3 text-sm text-fg-muted">Go ahead, press it. This is only for practice.</p>
                </>
              )}
            </div>
          </div>

          {/* One big button forward, like a quiz (on every screen since
              2026-12-24). The last step has Publish instead. */}
          <div className={`flex gap-3 ${step === steps.length - 1 ? "lg:hidden" : ""}`}>
            {step > 0 && (
              <button type="button" onClick={() => goTo(step - 1)} className={`${arrow} shrink-0 lg:hidden`}>
                <span className="sr-only">Back to step {step}</span>
                <ArrowLeft aria-hidden="true" className="size-5" />
              </button>
            )}
            {step < steps.length - 1 && (
              <div className="grid flex-1">
                <Button look="site" onClick={() => goForward(step + 1)}>
                  {step === 0 ? "Next: make it yours" : "Next: go live"}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Computers: the arrow buttons */}
          <div className="flex items-center gap-3 max-lg:hidden">
            <button type="button" aria-disabled={step === 0} onClick={() => goTo(Math.max(0, step - 1))} className={arrow}>
              <span className="sr-only">Previous step</span>
              <ArrowLeft aria-hidden="true" className="size-5" />
            </button>
            <button type="button" aria-disabled={step === steps.length - 1} onClick={() => goTo(Math.min(steps.length - 1, step + 1))} className={arrow}>
              <span className="sr-only">Next step</span>
              <ArrowRight aria-hidden="true" className="size-5" />
            </button>
            <p className="text-sm text-fg-muted">
              Step {step + 1} of {steps.length}
            </p>
          </div>
        </div>
        </div>

        {/* The website itself, and on phones and tablets the ending beside it */}
        <div className="lg:contents">
          <div className={`flex items-center transition-[gap] duration-700 motion-reduce:transition-none lg:contents ${status === "live" ? "gap-4 sm:gap-7" : "gap-0"}`}>
            <div
              // Phones and tablets: no height until it's published, then most
              // of the screen, then a small phone-shaped picture. Computers: always there.
              className={`relative shrink-0 transition-[width,height,opacity] duration-900 ease-[cubic-bezier(0.5,0,0.15,1)] motion-reduce:transition-none lg:visible lg:h-auto lg:w-auto lg:opacity-100 ${
                status === "live"
                  ? "h-[19rem] w-[7.75rem] sm:w-1/2"
                  : status === "reveal"
                    ? "h-[min(62svh,40rem)] w-full"
                    : "invisible h-0 w-full overflow-hidden opacity-0"
              }`}
            >
              <LiveSite design={design} color={design.colors[colorIndex]} name={name.trim()} headline={headline} touring={status === "reveal"} />
              <div
                aria-hidden="true"
                className={`absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-lg bg-[#0b1020] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-xl transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none ${
                  status === "reveal" ? "translate-y-0 opacity-100" : status === "live" ? "-translate-y-6 opacity-0 lg:translate-y-0 lg:opacity-100" : "-translate-y-6 opacity-0"
                }`}
              >
                <span className="size-2 rounded-full bg-[#4ade9b]" />
                Your site is live
              </div>
              <div ref={burst} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2">
                {Array.from({ length: 36 }, (_, index) => (
                  <span key={index} className={`invisible absolute h-7 w-2 rounded-sm ${["bg-[#18c9ff]", "bg-[#0b3cff]", "bg-[#ffc857]"][index % 3]}`} />
                ))}
              </div>
            </div>

            {status === "live" && (
              <div className="min-w-0 flex-1 motion-safe:animate-rise [animation-delay:350ms] lg:hidden">
                <h3 ref={revealTitle} tabIndex={-1} className="font-heading text-heading outline-none">
                  Your site is live!
                </h3>
                <p className="mt-2 text-[0.9375rem] text-fg-muted">This was just practice. Want it for real? Keep building it with a free account.</p>
                <button
                  type="button"
                  onClick={startOver}
                  className="mt-3 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-accent underline-offset-4 hover:underline"
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Start over
                </button>
              </div>
            )}
          </div>
          {status === "live" && (
            <div className="mt-5 grid gap-2.5 motion-safe:animate-rise [animation-delay:600ms] sm:grid-cols-2 lg:hidden">{nextSteps}</div>
          )}
        </div>

        {/* Read out by screen readers when it changes. */}
        <p role="status" className="sr-only">
          {status === "publishing" ? "Publishing" : revealed ? "Your practice site is live" : ""}
        </p>
      </div>
    </div>
  );
}
