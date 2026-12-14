"use client";

import { useActionState } from "react";
import { ArrowUpRight, Lock } from "lucide-react";
import { startCheckout, type CheckoutState } from "@/app/(dashboard)/dashboard/buy/[id]/actions";

// The "Continue to secure payment" button on the Buy page, in the brand
// blue (Miguelle, 2026-12-14: not the cyan). A real form, so
// it works even before the page's scripts have loaded.

export default function CheckoutButton({ templateId }: { templateId: string }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(startCheckout, {});
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="templateId" value={templateId} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-14 items-center justify-between gap-3 rounded-full bg-accent pr-2 pl-6 font-semibold text-white shadow-[0_16px_40px_-12px_rgb(11_60_255/0.6)] hover:bg-accent-hover transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-70 motion-reduce:transition-none"
      >
        <span className="inline-flex items-center gap-2">
          <Lock aria-hidden="true" className="size-4" />
          {pending ? "Opening the payment page…" : "Continue to secure payment"}
        </span>
        <span className="grid size-10 place-items-center rounded-full bg-white text-accent">
          <ArrowUpRight aria-hidden="true" className="size-5" />
        </span>
      </button>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {state.error}
        </p>
      )}
    </form>
  );
}
