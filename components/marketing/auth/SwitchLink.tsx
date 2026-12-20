"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { safeNext } from "@/lib/auth/safe-next";

// "Log in" on Create account, and the other way round. It keeps "?next=…",
// so someone who pressed "Try it free" and already has an account still
// lands on that template after logging in (2026-12-16).
const className = "font-medium text-signal underline-offset-4 hover:underline";

export default function SwitchLink({ to, children }: { to: "/login" | "/signup"; children: React.ReactNode }) {
  return (
    <Suspense fallback={<Link href={to} className={className}>{children}</Link>}>
      <WithNext to={to}>{children}</WithNext>
    </Suspense>
  );
}

function WithNext({ to, children }: { to: "/login" | "/signup"; children: React.ReactNode }) {
  const next = useSearchParams().get("next");
  const href = next ? `${to}?next=${encodeURIComponent(safeNext(next))}` : to;
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
