"use client"; // it talks to Supabase from the browser

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/client";
import { APP_CODE_LENGTH, cleanCode, validateAppCode } from "@/lib/validation";

// The form on /verify: "type the code your authenticator app shows"
// (Phase 3, Milestone 3.2).
//
// In plain words: when someone turns on two-step verification, Studio and
// their phone app share a secret. Every 30 seconds both use it to work out
// the same 6 numbers. Typing those numbers proves they hold that phone, so a
// stolen email account alone isn't enough to get into Studio.
//
// Supabase does the checking (challenge = "I'm about to send a code",
// verify = "here it is"). When it's right, the sign-in is upgraded to
// "two steps" (Supabase calls it aal2) and the dashboard opens.

const subscribeNever = () => () => {};
const readSearch = () => window.location.search;

export default function SecondStepForm() {
  const id = useId();
  const router = useRouter();
  const search = useSyncExternalStore(subscribeNever, readSearch, () => "");
  const next = safeNext(new URLSearchParams(search).get("next"));

  const [factorId, setFactorId] = useState<string | null>(null);
  const [loadProblem, setLoadProblem] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // Find which authenticator app this account uses.
  useEffect(() => {
    let cancelled = false;
    createClient()
      .auth.mfa.listFactors()
      .then(({ data, error: listError }) => {
        if (cancelled) return;
        const factor = data?.totp[0];
        if (listError || !factor) {
          setLoadProblem("We couldn't load your two-step settings. Refresh the page, or sign out and sign in again.");
          return;
        }
        setFactorId(factor.id);
        input.current?.focus();
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = cleanCode(code);
    const problem = validateAppCode(cleaned);
    setError(problem);
    if (problem || !factorId) {
      input.current?.focus();
      return;
    }

    setBusy(true);
    const { error: verifyError } = await createClient().auth.mfa.challengeAndVerify({ factorId, code: cleaned });
    if (verifyError) {
      setBusy(false);
      setError(
        verifyError.status === 429
          ? "Too many tries. Wait a minute, then try again."
          : "That code didn't work. Codes change every 30 seconds: type the one showing now.",
      );
      setCode("");
      input.current?.focus();
      return;
    }
    router.replace(next);
    router.refresh();
  }

  const errorId = `${id}-error`;
  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      {loadProblem && (
        <p role="alert" className="text-center text-sm font-medium text-danger">
          {loadProblem}
        </p>
      )}
      <div className="grid gap-1.5">
        <label htmlFor={`${id}-code`} className="font-medium">
          {APP_CODE_LENGTH}-digit code from your app
        </label>
        <input
          ref={input}
          id={`${id}-code`}
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={APP_CODE_LENGTH + 2}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-h-12 w-full min-w-0 rounded-control border border-line-strong bg-panel px-4 text-center font-mono text-2xl tracking-[0.3em] aria-invalid:border-danger"
        />
        {error && (
          <p id={errorId} className="text-sm font-medium text-danger">
            {error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={busy || !factorId}
        className="bg-brand-gradient inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-medium text-white shadow-lg shadow-accent/25 transition-transform hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none"
      >
        {busy ? "Checking…" : "Continue"}
        <ArrowRight aria-hidden="true" className="size-4" />
      </button>

      <p className="text-center text-sm text-fg-muted">
        Lost the phone with your authenticator app? Contact MigsFlow support and we&apos;ll help you back in after
        confirming it&apos;s you.
      </p>
    </form>
  );
}
