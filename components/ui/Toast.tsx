"use client"; // it appears, waits, and leaves on its own

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Rocket, X } from "lucide-react";

// A small message that slides down at the top of the screen (a "toast"),
// after saving or publishing in the editor (Miguelle, 2026-11-29: "something
// that pops up at the top that lets people know all the changes are saved").
//
// - Good news leaves by itself after a few seconds; a problem stays until
//   it's closed, so nobody misses it.
// - Screen readers read it out (role="status", or "alert" for problems).
// - With reduce motion on, it appears and leaves without sliding.
//
// Vanilla comparison: a <div> that JavaScript adds a "show" class to, then
// removes with setTimeout. Here "shown" is a piece of state and the timer
// lives in an effect, which React cleans up if the message changes.

export type ToastMessage = {
  tone: "saved" | "published" | "error";
  text: string;
  /** Different for every message, so the same words shown twice still pop up again. */
  id: number;
};

const looks = {
  saved: { Icon: CheckCircle2, ring: "border-success/40", icon: "bg-success/15 text-success" },
  published: { Icon: Rocket, ring: "border-signal/50", icon: "bg-brand-gradient text-white" },
  error: { Icon: AlertTriangle, ring: "border-danger/50", icon: "bg-danger/15 text-danger" },
};

export default function Toast({ message, onClose }: { message: ToastMessage | null; onClose: () => void }) {
  const [shown, setShown] = useState(false);
  // The current "leave" step, so the close button uses the same one.
  const leaveRef = useRef<() => void>(() => undefined);

  // Slide in when a new message arrives; good news slides out after 4 seconds.
  // Leaving = slide out, then (after the 300 ms slide) tell the editor it's gone.
  useEffect(() => {
    if (!message) return;
    let gone: number | undefined;
    const leave = () => {
      setShown(false);
      gone = window.setTimeout(onClose, 300);
    };
    const show = requestAnimationFrame(() => setShown(true));
    const hide = message.tone === "error" ? undefined : window.setTimeout(leave, 4000);
    leaveRef.current = leave;
    return () => {
      cancelAnimationFrame(show);
      window.clearTimeout(hide);
      window.clearTimeout(gone);
    };
  }, [message, onClose]);

  if (!message) return null;
  const { Icon, ring, icon } = looks[message.tone];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
      <div
        role={message.tone === "error" ? "alert" : "status"}
        className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border bg-panel py-2.5 pr-2 pl-2.5 shadow-2xl shadow-accent/15 transition-[translate,opacity,scale] duration-300 ease-out motion-reduce:transition-none dark:shadow-black/40 ${ring} ${
          shown ? "translate-y-0 scale-100 opacity-100" : "-translate-y-4 scale-95 opacity-0"
        }`}
      >
        <span className={`grid size-9 shrink-0 place-items-center rounded-full ${icon}`}>
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <p className="text-sm font-medium">{message.text}</p>
        <button
          type="button"
          onClick={() => leaveRef.current()}
          className="grid size-9 shrink-0 place-items-center rounded-full text-fg-muted transition-colors hover:bg-raised hover:text-fg"
        >
          <X aria-hidden="true" className="size-4" />
          <span className="sr-only">Close message</span>
        </button>
      </div>
    </div>
  );
}
