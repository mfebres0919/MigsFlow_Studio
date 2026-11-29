"use client"; // it highlights parts of the page and moves from step to step

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { PlayCircle } from "lucide-react";
import Button from "@/components/ui/Button";
import { saveTourDone } from "@/lib/data/profile";
import { tourSteps, WELCOME_VIDEO } from "@/lib/onboarding";

// The dashboard tour (Phase 3, Milestone 3.5; Miguelle 2026-11-28: "highlight
// certain parts in the dashboard ... Next ... or people can skip it").
//
// - It opens by itself on the Overview the first time someone signs in, and
//   again from "Take the tour" in Account settings (?tour=1).
// - Each step dims the page and cuts a lit "window" around one part of it
//   (a menu link marked data-tour="…"), with a small card beside it:
//   Back, Next, Skip. The first step has the welcome video spot.
// - Finishing or skipping saves "done" to the account, so it isn't shown
//   again, on any computer.
// - Keyboard: it's a real <dialog>, so focus stays inside, Escape skips, and
//   the page behind can't be reached until it closes. With reduce motion on,
//   nothing slides.
// - On a phone the menu is folded away, so steps about menu links show as a
//   centered card instead of pointing at something hidden.

type Box = { top: number; left: number; width: number; height: number };

const PAD = 6; // space around the lit window
const CARD_WIDTH = 340;

// "?tour=1" in the address (from "Take the tour" in Account settings) opens it again.
const subscribeNever = () => () => {};
const readSearch = () => window.location.search;

export default function Tour({ firstTime }: { firstTime: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const search = useSyncExternalStore(subscribeNever, readSearch, () => "");
  const [closed, setClosed] = useState(false);
  const open = (firstTime || new URLSearchParams(search).get("tour") === "1") && !closed;
  const [step, setStep] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const current = tourSteps[step];
  const last = step === tourSteps.length - 1;

  // Show or hide the real <dialog> to match "open".
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  // Where is the part this step points at? Re-measured when the window
  // changes size or the page scrolls. null = nothing visible to point at.
  const measure = useCallback(() => {
    const target = current.target ? document.querySelector<HTMLElement>(`[data-tour="${current.target}"]`) : null;
    const rect = target?.getBoundingClientRect();
    if (!target || !rect || rect.width === 0 || target.closest("dialog:not([open])")) {
      setBox(null);
      return;
    }
    setBox({ top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 });
  }, [current]);

  useLayoutEffect(() => {
    if (!open) return;
    // Bring the part into view first (the checklist can be lower down the page).
    if (current.target) {
      document
        .querySelector<HTMLElement>(`[data-tour="${current.target}"]`)
        ?.scrollIntoView({ block: "nearest", behavior: "instant" as ScrollBehavior });
    }
    // Measure on the next frame, once the scroll above has settled.
    const frame = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, current, measure]);

  function finish() {
    setClosed(true);
    setStep(0);
    void saveTourDone(); // saved quietly; if it fails, the tour just shows again next time
    // "?tour=1" (Take the tour again) has done its job: tidy the address.
    if (window.location.search.includes("tour=1")) window.history.replaceState(null, "", window.location.pathname);
  }

  // The card sits to the right of the lit part when there's room (menu links
  // on the left), otherwise under it, otherwise in the middle of the screen.
  let cardPlace = "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2";
  let cardStyle: React.CSSProperties | undefined;
  if (box) {
    const roomRight = window.innerWidth - (box.left + box.width) > CARD_WIDTH + 24;
    cardPlace = "";
    cardStyle = roomRight
      ? { top: Math.max(16, Math.min(box.top, window.innerHeight - 280)), left: box.left + box.width + 16 }
      : { top: Math.min(box.top + box.height + 12, window.innerHeight - 280), left: Math.max(16, Math.min(box.left, window.innerWidth - CARD_WIDTH - 16)) };
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      // Escape: the browser closes the dialog; count that as "skip".
      onCancel={(event) => {
        event.preventDefault();
        finish();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-transparent"
    >
      {/* The dimmed page with a lit window: one box whose enormous shadow
          darkens everything around it. Without a target, the whole page dims. */}
      <div
        aria-hidden="true"
        // A position that changes with every step, so it's set as a style (the handbook's dynamic-value exception).
        style={box ? { top: box.top, left: box.left, width: box.width, height: box.height } : undefined}
        className={`pointer-events-none fixed rounded-xl transition-[top,left,width,height] duration-300 ease-out motion-reduce:transition-none ${
          box
            ? "shadow-[0_0_0_9999px_rgb(5_8_20/0.6)] ring-2 ring-signal ring-offset-2 ring-offset-transparent"
            : "inset-0 bg-[rgb(5_8_20/0.6)]"
        }`}
      />

      <div
        style={cardStyle}
        className={`fixed rounded-panel border border-line bg-panel p-5 text-fg shadow-2xl ${cardPlace} ${
          step === 0 ? "w-[min(520px,calc(100vw-32px))]" : "w-[min(340px,calc(100vw-32px))]"
        }`}
      >
        <p className="text-sm font-medium text-signal">
          Step {step + 1} of {tourSteps.length}
        </p>
        <h2 id={titleId} className="mt-1 font-display text-xl font-semibold tracking-wide">
          {current.title}
        </h2>

        {step === 0 && (
          <div className="mt-4 overflow-hidden rounded-control border border-line bg-raised">
            {WELCOME_VIDEO ? (
              // When the video is added, give it captions too (a .vtt file and a <track>).
              <video src={WELCOME_VIDEO} controls preload="metadata" className="aspect-video w-full" />
            ) : (
              // A spot for Miguelle's video, clearly marked as not there yet.
              <div className="grid aspect-video place-items-center text-center text-fg-muted">
                <div>
                  <PlayCircle aria-hidden="true" className="mx-auto size-10 text-signal" />
                  <p className="mt-2 font-medium text-fg">Welcome video coming soon</p>
                  <p className="text-sm">A short walkthrough of your dashboard.</p>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="mt-3 text-fg-muted">{current.text}</p>

        {/* Progress dots: words carry the meaning ("Step 2 of 6" above); the dots just show it. */}
        <div aria-hidden="true" className="mt-4 flex gap-1.5">
          {tourSteps.map((_, index) => (
            <span key={index} className={`h-1.5 rounded-full transition-all motion-reduce:transition-none ${index === step ? "w-5 bg-signal" : "w-1.5 bg-line-strong"}`} />
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={finish}>
            {step === 0 ? "Skip the tour" : "Skip"}
          </Button>
          <div className="flex gap-2">
            {step > 0 && (
              <Button variant="secondary" size="sm" onClick={() => setStep((value) => value - 1)}>
                Back
              </Button>
            )}
            <Button size="sm" autoFocus onClick={() => (last ? finish() : setStep((value) => value + 1))}>
              {step === 0 ? "Take the tour" : last ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
