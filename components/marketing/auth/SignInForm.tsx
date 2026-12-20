"use client"; // it talks to Supabase from the browser and changes what it shows step by step

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import Turnstile, { turnstileSiteKey, type TurnstileHandle } from "@/components/marketing/auth/Turnstile";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/client";
import { CODE_LENGTH, cleanCode, validateCode, validateEmail, validateName } from "@/lib/validation";

// The form on the Log in and Create account pages (Phase 3, Milestone 3.1).
//
// Studio signs people in WITHOUT a password (Miguelle, 2026-11-28):
//   1. They type their email (and, to create an account, their name and business).
//   2. Supabase emails them a code (CODE_LENGTH digits, set in lib/validation.ts).
//   3. They type the code here, and they're in.
// Or they press "Continue with Google" and sign in on Google's own page.
// Studio never sees or stores a password.
//
// Vanilla comparison: in a plain HTML site this would be two <form>s, with
// JavaScript hiding one and showing the other. Here one piece of state,
// "step", decides which form React draws.

type Kind = "login" | "signup";

const words: Record<Kind, { send: string; intro: string }> = {
  login: {
    send: "Email me a sign-in code",
    intro: `No password needed: we email you an ${CODE_LENGTH}-digit code each time.`,
  },
  signup: {
    send: "Create my account",
    intro: `No password needed: we email you an ${CODE_LENGTH}-digit code.`,
  },
};

/** After this long without a pass from the bot check, say it's taking too long (Miguelle, 2026-12-20:
    Firefox's tracking protection can stall it with no error, leaving the page waiting forever). */
const SLOW_CHECK_MS = 15_000;

/** How long before "Send a new code" works again. Supabase allows one email per minute per address. */
const RESEND_SECONDS = 60;

// Reads "?next=…", "?error=…" and "?signedOut=1" from the address, in the browser only.
const subscribeNever = () => () => {};
const readSearch = () => window.location.search;

export default function SignInForm({ kind }: { kind: Kind }) {
  const id = useId();
  const search = useSyncExternalStore(subscribeNever, readSearch, () => "");
  const params = new URLSearchParams(search);
  const next = safeNext(params.get("next"));

  const [step, setStep] = useState<"details" | "code">("details");
  const [values, setValues] = useState({ name: "", business: "", email: "", code: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [waitSeconds, setWaitSeconds] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);
  // The bot check's one-time pass (components/marketing/auth/Turnstile.tsx).
  const turnstile = useRef<TurnstileHandle>(null);
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaFailed, setCaptchaFailed] = useState(false);
  const [captchaSlow, setCaptchaSlow] = useState(false);
  // Cloudflare is showing its "Verify you are human" box: waiting on the visitor, not stuck.
  const [captchaBox, setCaptchaBox] = useState(false);
  // Ready to send: either the check has given a pass, or no check is set up.
  const ready = !turnstileSiteKey || Boolean(captcha);

  // Waiting on the bot check: after SLOW_CHECK_MS, show the "taking too long" message.
  // Starts again each time a pass is used up and a new one is needed.
  useEffect(() => {
    if (!turnstileSiteKey || ready || captchaFailed) return;
    const timer = window.setTimeout(() => setCaptchaSlow(true), SLOW_CHECK_MS);
    return () => window.clearTimeout(timer);
  }, [ready, captchaFailed]);

  // Counts down the "Send a new code" wait, one second at a time.
  useEffect(() => {
    if (waitSeconds <= 0) return;
    const timer = window.setTimeout(() => setWaitSeconds((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [waitSeconds]);

  // Coming back with the Back button from Google's page, the browser restores
  // this page as it was, with a pass that was already used. Get a new one.
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) turnstile.current?.reset();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // When the code step appears, put the cursor in the code box.
  useEffect(() => {
    if (step === "code") codeInput.current?.focus();
  }, [step]);

  const set = (name: keyof typeof values) => (value: string) => setValues((current) => ({ ...current, [name]: value }));

  /** Asks Supabase to email a code. Used by the first step and by "Send a new code". */
  async function sendCode(): Promise<boolean> {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email: values.email.trim(),
      options: {
        // Log in never creates an account; Create account does.
        shouldCreateUser: kind === "signup",
        // Saved with a new account. (Ignored if the email already has one.)
        data: kind === "signup" ? { full_name: values.name.trim(), business_name: values.business.trim() } : undefined,
        // The bot check's pass. Supabase confirms it with Cloudflare before sending anything.
        captchaToken: captcha ?? undefined,
      },
    });
    // Each pass works once: start the check again for the next request.
    turnstile.current?.reset();
    if (!error) return true;
    // On Log in, an email with no account gets the same "check your email"
    // screen as a real one, so this page can't be used to find out who has
    // an account (a security habit called "no account enumeration").
    if (kind === "login" && error.code === "otp_disabled") return true;
    if (error.code === "captcha_failed") {
      setProblem("The security check didn't go through. Wait a moment, then try again.");
    } else if (error.status === 429) {
      setProblem("Too many codes were asked for. Wait a minute, then try again.");
    } else {
      setProblem("We couldn't send the code just now. Check your connection and try again.");
    }
    return false;
  }

  async function handleDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem(null);
    const found: Record<string, string> = {};
    if (kind === "signup") {
      const nameProblem = validateName(values.name);
      if (nameProblem) found.name = nameProblem;
      if (!values.business.trim()) found.business = "Enter your business or organization name.";
    }
    const emailProblem = validateEmail(values.email);
    if (emailProblem) found.email = emailProblem;
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setBusy(true);
    const sent = await sendCode();
    setBusy(false);
    if (sent) {
      setStep("code");
      setWaitSeconds(RESEND_SECONDS);
    }
  }

  async function handleCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem(null);
    const code = cleanCode(values.code);
    const codeProblem = validateCode(code);
    setErrors(codeProblem ? { code: codeProblem } : {});
    if (codeProblem) {
      codeInput.current?.focus();
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({ email: values.email.trim(), token: code, type: "email" });
    if (error) {
      setBusy(false);
      setErrors({
        code:
          error.status === 429
            ? "Too many tries. Wait a minute, then send a new code."
            : "That code is wrong or has expired. Check the newest email, or send a new code.",
      });
      codeInput.current?.focus();
      return;
    }
    // Signed in: the sign-in cookies are set. Stop at /auth/after-sign-in
    // (new-device email check), which then sends them to the dashboard, or
    // where they were heading. A full page load, so the server runs that stop.
    window.location.replace(new URL(`/auth/after-sign-in?next=${encodeURIComponent(next)}`, window.location.origin).href);
  }

  async function handleResend() {
    setProblem(null);
    setBusy(true);
    const sent = await sendCode();
    setBusy(false);
    if (sent) {
      setWaitSeconds(RESEND_SECONDS);
      setProblem(null);
      setValues((current) => ({ ...current, code: "" }));
    }
  }

  // Messages carried in the address from another page.
  const notice =
    params.get("error") === "google"
      ? "Google sign-in didn't finish. Try again, or use your email."
      : params.get("signedOut") === "all"
        ? "You're signed out on every device."
        : params.get("signedOut")
          ? "You're signed out."
          : null;

  const inputClass =
    "min-h-12 w-full min-w-0 rounded-control border border-line-strong bg-panel px-4 text-base aria-invalid:border-danger";
  const googleClass =
    "inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-line-strong bg-panel px-6 font-medium transition-colors hover:bg-raised";
  const primaryClass =
    "bg-brand-gradient group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-medium text-white shadow-lg shadow-accent/25 transition-transform hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none";

  // The bot check sits under whichever step is showing, so it keeps working
  // when the form switches to the code step (for "Send a new code").
  const check = (
    <>
      {turnstileSiteKey && !ready && !captchaFailed && (
        <p
          role="status"
          className={`text-center text-sm ${captchaSlow && !captchaBox ? "font-medium text-warning" : "text-fg-muted"}`}
        >
          {captchaBox
            ? "Tick the box below to continue."
            : captchaSlow
              ? "The security check is taking too long. Refresh the page, or try another browser. Strict privacy settings (like Firefox's strict tracking protection) can block it."
              : "Running a quick security check…"}
        </p>
      )}
      {captchaFailed && (
        <p role="alert" className="text-center text-sm font-medium text-danger">
          The security check couldn&apos;t load. Refresh the page, and make sure no browser extension is blocking
          challenges.cloudflare.com.
        </p>
      )}
      <Turnstile
        ref={turnstile}
        onToken={(token) => {
          setCaptcha(token);
          if (token) {
            setCaptchaFailed(false);
            setCaptchaSlow(false);
          }
        }}
        onError={() => setCaptchaFailed(true)}
        onInteractive={setCaptchaBox}
      />
    </>
  );

  if (step === "code") {
    const errorId = `${id}-code-error`;
    return (
      <div className="grid gap-5">
        <form noValidate onSubmit={handleCode} className="grid gap-5">
          {/* role="status": screen readers read this out when it replaces the first form. */}
          <div role="status" className="grid justify-items-center gap-3 text-center">
            <span className="bg-brand-gradient grid size-14 place-items-center rounded-2xl text-white shadow-lg shadow-accent/25">
              <MailCheck aria-hidden="true" className="size-7" />
            </span>
            <h2 className="font-display text-xl font-medium">Check your email</h2>
            <p className="text-fg-muted">
              {kind === "login" ? "If there's an account for " : `We sent an ${CODE_LENGTH}-digit code to `}
              <span className="font-medium break-all text-fg">{values.email.trim()}</span>
              {kind === "login" ? `, we sent it an ${CODE_LENGTH}-digit code.` : "."} It expires in one hour.
            </p>
          </div>

          <div className="grid gap-1.5">
            <label htmlFor={`${id}-code`} className="font-medium">
              {CODE_LENGTH}-digit code
            </label>
            <input
              ref={codeInput}
              id={`${id}-code`}
              name="code"
              // A text box that shows the number keypad on phones and lets the
              // phone offer the code from the email ("one-time-code").
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={CODE_LENGTH + 3} // room for a space or dash typed in the middle
              value={values.code}
              onChange={(event) => set("code")(event.target.value)}
              aria-invalid={errors.code ? true : undefined}
              aria-describedby={errors.code ? errorId : undefined}
              className={`${inputClass} text-center font-mono text-2xl tracking-[0.3em]`}
            />
            {errors.code && (
              <p id={errorId} className="text-sm font-medium text-danger">
                {errors.code}
              </p>
            )}
          </div>

          <button type="submit" disabled={busy} className={primaryClass}>
            {busy ? "Checking…" : kind === "login" ? "Log in" : "Confirm and continue"}
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>

          {problem && (
            <p role="alert" className="text-center text-sm font-medium text-danger">
              {problem}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <button
              type="button"
              onClick={() => {
                setStep("details");
                setErrors({});
                setProblem(null);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 font-medium text-fg-muted hover:text-fg"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Use a different email
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={busy || waitSeconds > 0 || !ready}
              className="min-h-11 font-medium text-signal underline-offset-4 hover:underline disabled:text-fg-muted disabled:no-underline"
            >
              {waitSeconds > 0 ? `Send a new code in ${waitSeconds}s` : "Send a new code"}
            </button>
          </div>
          {kind === "login" && (
            <p className="text-center text-sm text-fg-muted">
              No email? Check spam, or make sure this is the address you signed up with.
            </p>
          )}
        </form>
        {check}
      </div>
    );
  }

  const fields =
    kind === "signup"
      ? ([
          { name: "name", label: "Your name", type: "text", autoComplete: "name" },
          { name: "business", label: "Business or organization", type: "text", autoComplete: "organization" },
          { name: "email", label: "Email address", type: "email", autoComplete: "email" },
        ] as const)
      : ([{ name: "email", label: "Email address", type: "email", autoComplete: "email" }] as const);

  return (
    <div className="grid gap-5">
      {notice && (
        <p
          role="status"
          className="rounded-control border border-line bg-raised px-4 py-3 text-center text-sm font-medium"
        >
          {notice}
        </p>
      )}

      {/* Google first: one click for anyone with a Google account. A plain
          link to Studio's own server (app/auth/google/route.ts), which starts
          the trip to Google, so Google's screen says "Sign in to migsflow.studio".
          (A plain <a>, not next/link: this address is a server step, not a page.) */}
      {ready ? (
        <a
          href={`/auth/google?next=${encodeURIComponent(next)}${captcha ? `&captcha=${encodeURIComponent(captcha)}` : ""}`}
          className={googleClass}
        >
          <GoogleMark />
          Continue with Google
        </a>
      ) : (
        // Waiting for the bot check: shown, but not clickable yet (a link with no address).
        <a aria-disabled="true" className={`${googleClass} cursor-not-allowed opacity-60`}>
          <GoogleMark />
          Continue with Google
        </a>
      )}

      <div className="flex items-center gap-3 text-sm text-fg-muted">
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
        or use your email
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </div>

      {/* noValidate: our own messages replace the browser's, so they read the same everywhere. */}
      {/* On Create account, name and business sit side by side from sm up (a shorter page,
          Miguelle 2026-12-20); email spans both columns. */}
      <form ref={form} noValidate onSubmit={handleDetails} className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const inputId = `${id}-${field.name}`;
          const errorId = `${inputId}-error`;
          const error = errors[field.name];
          return (
            <div key={field.name} className={`grid content-start gap-1.5 ${field.name === "email" ? "sm:col-span-2" : ""}`}>
              <label htmlFor={inputId} className="font-medium">
                {field.label}
              </label>
              <input
                id={inputId}
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                value={values[field.name]}
                onChange={(event) => set(field.name)(event.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                className={inputClass}
              />
              {error && (
                <p id={errorId} className="text-sm font-medium text-danger">
                  {error}
                </p>
              )}
            </div>
          );
        })}

        <button type="submit" disabled={busy || !ready} className={`${primaryClass} mt-1 sm:col-span-2`}>
          {busy ? "Sending…" : words[kind].send}
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
        {problem && (
          <p role="alert" className="text-center text-sm font-medium text-danger sm:col-span-2">
            {problem}
          </p>
        )}
        <p className="text-center text-sm text-fg-muted sm:col-span-2">
          {words[kind].intro}
          {kind === "signup" && (
            <>
              {" "}
              <Link href="/privacy" className="font-medium text-signal underline-offset-4 hover:underline">
                Privacy policy
              </Link>
            </>
          )}
        </p>
      </form>
      {check}
    </div>
  );
}

/** Google's "G", in Google's own colors, as their sign-in button rules ask. Decoration: the button's words say "Google". */
function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="size-5 shrink-0">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}
