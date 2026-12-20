"use client"; // it loads Cloudflare's check into the page and listens for its answer

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

// Cloudflare Turnstile: the bot check on Log in and Create account
// (Phase 3, Milestone 3.1).
//
// How it works, in plain words:
//   - Cloudflare's small script looks at the visitor's browser in the
//     background. Most people never see anything; once in a while it shows a
//     "Verifying…" box or asks for one click. No picture puzzles.
//   - When it's satisfied, it hands this page a one-time pass ("token").
//   - The form sends that pass to Supabase along with the request. Supabase
//     asks Cloudflare, using the Turnstile SECRET key (kept in Supabase, never
//     here), whether the pass is real. No pass, no email sent.
//   - Each pass works once and for a few minutes, so after every use the
//     check runs again in the background for the next one.
//
// The site key below is public (NEXT_PUBLIC_): it only shows the check. If it
// isn't set (for example on a test copy), no check is shown and none is sent.

export const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

/** What the form can ask the check to do. */
export type TurnstileHandle = { reset: () => void };

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let scriptPromise: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script once per visit, however many forms ask for it. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile missing")));
    script.onerror = () => {
      scriptPromise = null; // let a later attempt try again
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

type TurnstileProps = {
  /** Called with a fresh one-time pass, or null when there is none (used, expired, or failed). */
  onToken: (token: string | null) => void;
  /** Called when the check can't run at all (blocked script, no connection). */
  onError: () => void;
  /** Called with true when Cloudflare shows its "Verify you are human" box, false when it's gone. */
  onInteractive?: (showing: boolean) => void;
  ref?: Ref<TurnstileHandle>;
};

export default function Turnstile({ onToken, onError, onInteractive, ref }: TurnstileProps) {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  // Keep the latest callbacks without restarting the check when they change.
  const callbacks = useRef({ onToken, onError, onInteractive });
  useEffect(() => {
    callbacks.current = { onToken, onError, onInteractive };
  });

  // Lets the form say "that pass is used up, get a new one".
  useImperativeHandle(ref, () => ({
    reset() {
      callbacks.current.onToken(null);
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    if (!turnstileSiteKey) return;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !box.current) return;
        widgetId.current = api.render(box.current, {
          sitekey: turnstileSiteKey,
          // Only takes up space when it actually needs the visitor (rare).
          appearance: "interaction-only",
          size: "flexible",
          theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
          callback: (token: string) => callbacks.current.onToken(token),
          "expired-callback": () => callbacks.current.onToken(null),
          "error-callback": () => {
            callbacks.current.onToken(null);
            callbacks.current.onError();
          },
          // The "Verify you are human" box appears or goes away.
          "before-interactive-callback": () => callbacks.current.onInteractive?.(true),
          "after-interactive-callback": () => callbacks.current.onInteractive?.(false),
          // Cloudflare says this browser can't run the check at all.
          "unsupported-callback": () => {
            callbacks.current.onToken(null);
            callbacks.current.onError();
          },
        });
      })
      .catch(() => callbacks.current.onError());
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, []);

  if (!turnstileSiteKey) return null;
  return <div ref={box} className="flex justify-center empty:hidden" />;
}
