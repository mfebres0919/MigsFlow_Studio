"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import { ArrowUpRight, CircleAlert, MailCheck } from "lucide-react";
import { sendContactMessage, type ContactField, type ContactState } from "@/app/(public)/contact/actions";
import { TOPICS } from "@/app/(public)/contact/topics";

// The Contact page form (2026-12-14). The checks run on the server
// (contact/actions.ts); this shows the errors beside each field, keeps what
// was typed, and swaps to a thank-you message once it's sent.

const initialState: ContactState = { status: "idle" };

const inputClass =
  "min-h-12 w-full min-w-0 rounded-control border border-line-strong bg-panel px-4 text-base text-fg aria-invalid:border-danger";

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);
  const id = useId();
  const thanksRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // After a send: move focus to the thank-you message, or to the first field with a problem.
  useEffect(() => {
    if (state.status === "sent") thanksRef.current?.focus();
    if (state.status === "error" && state.errors) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [state]);

  if (state.status === "sent") {
    return (
      <div ref={thanksRef} tabIndex={-1} role="status" className="grid justify-items-center gap-4 py-10 text-center outline-none">
        <span className="grid size-16 place-items-center rounded-2xl bg-brand-gradient text-white shadow-lg shadow-accent/30">
          <MailCheck aria-hidden="true" className="size-8" />
        </span>
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Message sent!</h2>
        <p className="max-w-sm text-fg-muted">
          Thanks for reaching out. We&apos;ll email you back within 24 to 48 business hours with how to move forward.
        </p>
      </div>
    );
  }

  const error = (name: ContactField) => state.errors?.[name];
  const value = (name: ContactField) => state.values?.[name] ?? "";
  // Each field: its label, then the error (if any) linked by aria-describedby.
  const describedBy = (name: ContactField, hint?: string) =>
    [hint, error(name) ? `${id}-${name}-error` : null].filter(Boolean).join(" ") || undefined;
  const errorText = (name: ContactField) =>
    error(name) ? (
      <p id={`${id}-${name}-error`} className="flex items-center gap-1.5 text-sm font-medium text-danger">
        <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
        {error(name)}
      </p>
    ) : null;

  return (
    // key: a new form after each error, so the fields start from what was typed.
    <form ref={formRef} key={JSON.stringify(state.values ?? {})} action={formAction} noValidate className="grid gap-5">
      <div aria-live="polite" className="empty:hidden">
        {state.message ? (
          <p role="alert" className="rounded-2xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
            {state.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid content-start gap-1.5">
          <label htmlFor={`${id}-name`} className="font-medium">
            Your name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            defaultValue={value("name")}
            aria-invalid={error("name") ? true : undefined}
            aria-describedby={describedBy("name")}
            className={inputClass}
          />
          {errorText("name")}
        </div>
        <div className="grid content-start gap-1.5">
          <label htmlFor={`${id}-email`} className="font-medium">
            Your email
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={200}
            defaultValue={value("email")}
            aria-invalid={error("email") ? true : undefined}
            aria-describedby={describedBy("email")}
            className={inputClass}
          />
          {errorText("email")}
        </div>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor={`${id}-topic`} className="font-medium">
          What&apos;s it about?
        </label>
        <select
          id={`${id}-topic`}
          name="topic"
          required
          defaultValue={value("topic") || TOPICS[0]}
          aria-invalid={error("topic") ? true : undefined}
          aria-describedby={describedBy("topic")}
          className={inputClass}
        >
          {TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
        {errorText("topic")}
      </div>

      <div className="grid gap-1.5">
        <label htmlFor={`${id}-message`} className="font-medium">
          Your message
        </label>
        <p id={`${id}-message-hint`} className="text-sm text-fg-muted">
          If you&apos;re stuck, tell us what you were trying to do and what happened.
        </p>
        <textarea
          id={`${id}-message`}
          name="message"
          required
          rows={6}
          maxLength={5000}
          defaultValue={value("message")}
          aria-invalid={error("message") ? true : undefined}
          aria-describedby={describedBy("message", `${id}-message-hint`)}
          className={`${inputClass} py-3`}
        />
        {errorText("message")}
      </div>

      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={pending}
          className="group inline-flex h-14 items-center gap-3 rounded-full bg-brand-gradient pr-2 pl-6 font-semibold text-white shadow-[0_16px_40px_-12px_rgb(11_60_255/0.45)] transition-transform hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none"
        >
          {pending ? "Sending…" : "Send message"}
          <span className="grid size-10 place-items-center rounded-full bg-white text-accent transition-transform group-hover:rotate-45 motion-reduce:transition-none">
            <ArrowUpRight aria-hidden="true" className="size-5" />
          </span>
        </button>
        <p className="text-sm text-fg-muted">We reply within 24 to 48 business hours.</p>
      </div>
    </form>
  );
}
