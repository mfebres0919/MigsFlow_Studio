"use client"; // it talks to Supabase from the browser and changes step by step

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { createClient } from "@/lib/supabase/client";
import { APP_CODE_LENGTH, cleanCode, validateAppCode } from "@/lib/validation";

// Account Settings > Two-step verification (Phase 3, Milestone 3.2).
// Optional for customers, recommended (Miguelle, 2026-11-28).
//
// How it works, in plain words:
//   1. Supabase makes a new secret for this account and shows it as a QR code.
//   2. The person scans it with an authenticator app on their phone (Google
//      Authenticator, Microsoft Authenticator, 1Password …). Now the app and
//      Supabase share the secret, and both turn it into the same 6 numbers
//      every 30 seconds.
//   3. They type the 6 numbers once here, to prove the scan worked. Only then
//      is it switched on (Supabase calls it a "verified factor").
// From then on, every sign-in asks for those numbers too (/verify).
//
// The secret is shown only during setup and never saved by Studio: Supabase
// keeps it. It is never written to the page's address, logs or browser storage.

type State =
  | { step: "loading" }
  | { step: "off" }
  | { step: "setup"; factorId: string; qr: string; secret: string }
  | { step: "on"; factorId: string }
  | { step: "failed" };

/**
 * required: the admin account (Milestone 3.3). Two-step is a must for it: the
 * database shows the admin nothing without it, so the card says so and
 * offers no "Turn off".
 */
export default function TwoStepCard({ required = false }: { required?: boolean }) {
  const id = useId();
  const [state, setState] = useState<State>({ step: "loading" });
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);
  const codeInput = useRef<HTMLInputElement>(null);

  // Is it on already?
  useEffect(() => {
    let cancelled = false;
    createClient()
      .auth.mfa.listFactors()
      .then(({ data, error: listError }) => {
        if (cancelled) return;
        if (listError || !data) return setState({ step: "failed" });
        const factor = data.totp[0];
        setState(factor ? { step: "on", factorId: factor.id } : { step: "off" });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (state.step === "setup") codeInput.current?.focus();
  }, [state.step]);

  async function startSetup() {
    setBusy(true);
    setError(null);
    const supabase = createClient();
    // A setup someone started earlier and never finished would block a new
    // one, so clear any unfinished ones first.
    const { data: existing } = await supabase.auth.mfa.listFactors();
    for (const factor of existing?.all ?? []) {
      if (factor.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: factor.id });
    }
    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "Authenticator app",
      issuer: "MigsFlow Studio", // the name the app shows next to the numbers
    });
    setBusy(false);
    if (enrollError || !data) {
      setError("We couldn't start the setup. Refresh the page and try again.");
      return;
    }
    setCode("");
    setState({ step: "setup", factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function cancelSetup() {
    if (state.step !== "setup") return;
    setBusy(true);
    // Throw away the half-finished setup so nothing is left behind.
    await createClient().auth.mfa.unenroll({ factorId: state.factorId });
    setBusy(false);
    setError(null);
    setState({ step: "off" });
  }

  async function finishSetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.step !== "setup") return;
    const cleaned = cleanCode(code);
    const problem = validateAppCode(cleaned);
    setError(problem);
    if (problem) {
      codeInput.current?.focus();
      return;
    }
    setBusy(true);
    const { error: verifyError } = await createClient().auth.mfa.challengeAndVerify({
      factorId: state.factorId,
      code: cleaned,
    });
    setBusy(false);
    if (verifyError) {
      setError(
        verifyError.status === 429
          ? "Too many tries. Wait a minute, then try again."
          : "That code didn't work. Make sure you scanned the code above, then type the numbers showing now.",
      );
      setCode("");
      codeInput.current?.focus();
      return;
    }
    setState({ step: "on", factorId: state.factorId });
  }

  async function turnOff() {
    if (state.step !== "on") return;
    setBusy(true);
    const supabase = createClient();
    const { error: removeError } = await supabase.auth.mfa.unenroll({ factorId: state.factorId });
    setBusy(false);
    setConfirmOff(false);
    if (removeError) {
      setError("We couldn't turn it off just now. Refresh the page and try again.");
      return;
    }
    // Update this device's sign-in so it no longer counts as "two steps".
    await supabase.auth.refreshSession();
    setError(null);
    setState({ step: "off" });
  }

  const status =
    state.step === "on" ? (
      <Badge tone="success">On</Badge>
    ) : state.step === "off" || state.step === "setup" ? (
      <Badge tone="warning">Off</Badge>
    ) : undefined;

  const errorId = `${id}-error`;

  return (
    <Card
      icon={ShieldCheck}
      title="Two-step verification"
      description={`${required ? "Required for the admin account." : "Recommended."} After your email code or Google, Studio also asks for a code from an app on your phone. Someone who gets into your email still can't get into Studio.`}
      action={status}
    >
      {state.step === "loading" && <p className="text-fg-muted">Checking your settings…</p>}

      {state.step === "failed" && (
        <p role="alert" className="font-medium text-danger">
          We couldn&apos;t load this setting. Refresh the page to try again.
        </p>
      )}

      {state.step === "off" && (
        <div className="grid gap-4">
          {required && (
            <p role="alert" className="rounded-2xl border border-warning/50 bg-warning/10 px-4 py-3 font-medium">
              This is the admin account, so two-step verification is required. Until it&apos;s on, your websites and
              details stay locked.
            </p>
          )}
          <p>
            You&apos;ll need an authenticator app on your phone. <strong>Any one works</strong>: Google Authenticator,
            Microsoft Authenticator, Authy, 1Password, or the Passwords app built into iPhones. They&apos;re free, and
            it doesn&apos;t matter whether you sign in to Studio with Google or an email code.
          </p>
          <div>
            <Button onClick={startSetup} disabled={busy}>
              <ShieldCheck aria-hidden="true" className="size-4" />
              {busy ? "Starting…" : "Set up two-step verification"}
            </Button>
          </div>
        </div>
      )}

      {state.step === "setup" && (
        <form noValidate onSubmit={finishSetup} className="grid gap-5">
          <ol className="grid list-decimal gap-5 pl-5">
            <li>
              <p>
                Open your authenticator app (any one) and choose to add an account, often a + button. In Microsoft
                Authenticator, pick &ldquo;Other account&rdquo;.
              </p>
            </li>
            <li>
              <p>Scan this QR code with the app.</p>
              {/* A plain <img>: the picture is made on the spot by Supabase
                  (a "data:" address), so next/image has nothing to optimize. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={state.qr}
                alt="QR code to add MigsFlow Studio to your authenticator app"
                width={180}
                height={180}
                className="mt-3 rounded-2xl border border-line bg-white p-2"
              />
              <details className="mt-3">
                <summary className="cursor-pointer font-medium text-signal">Can&apos;t scan it? Type a key instead</summary>
                <p className="mt-2 text-sm text-fg-muted">In the app, choose to enter a setup key, and type:</p>
                <p className="mt-1 font-mono text-base break-all select-all">{state.secret}</p>
              </details>
            </li>
            <li className="grid gap-1.5">
              <label htmlFor={`${id}-code`}>Type the {APP_CODE_LENGTH}-digit code the app now shows for MigsFlow Studio.</label>
              <input
                ref={codeInput}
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
                className="min-h-12 max-w-56 rounded-2xl border border-line-strong bg-panel px-4 text-center font-mono text-xl tracking-[0.3em] aria-invalid:border-danger"
              />
            </li>
          </ol>
          {error && (
            <p id={errorId} role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>
              {busy ? "Checking…" : "Turn on"}
            </Button>
            <Button variant="secondary" onClick={cancelSetup} disabled={busy}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {state.step === "on" && (
        <div className="grid gap-4">
          <p>
            Each time you sign in, Studio asks for the code from your authenticator app. Keep that app on your phone. If
            you lose the phone, contact MigsFlow support and we&apos;ll help you back in after confirming it&apos;s you.
          </p>
          {/* The admin can't turn it off here: it's required for that account. */}
          {!required && (
            <div>
              <Button variant="secondary" onClick={() => setConfirmOff(true)}>
                Turn off two-step verification
              </Button>
            </div>
          )}
        </div>
      )}

      {state.step !== "setup" && error && (
        <p role="alert" className="mt-4 text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <ConfirmDialog
        open={confirmOff}
        title="Turn off two-step verification?"
        confirmLabel="Turn it off"
        busy={busy}
        onConfirm={turnOff}
        onCancel={() => setConfirmOff(false)}
      >
        Signing in will only need your email code or Google again. Someone who gets into your email could then get into
        Studio. You can turn it back on any time.
      </ConfirmDialog>
    </Card>
  );
}
