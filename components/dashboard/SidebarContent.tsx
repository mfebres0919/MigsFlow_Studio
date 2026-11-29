import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import mark from "@/public/images/brand/migsflow-mark.svg";
import ActiveNav from "@/components/dashboard/ActiveNav";
import NavList from "@/components/dashboard/NavList";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { getCurrentCustomer } from "@/lib/data/customer";
import { initials } from "@/lib/format";
import { accountItems } from "@/lib/navigation";
import { site } from "@/lib/site";

// Everything inside the sidebar: brand, menu, and who is signed in.
// It is used twice: in the fixed sidebar on wide screens and inside the
// slide-out drawer on phones.
//
// The account box at the bottom reads who is signed in, which depends on the
// visitor's cookies, so it sits inside <Suspense>: the rest of the sidebar
// draws at once, and the box fills in a moment later.
export default function SidebarContent() {
  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <Link href="/dashboard" className="flex items-center gap-3 rounded-control px-2 py-1">
        <Image src={mark} alt="" width={32} height={32} />
        <span className="font-display text-base font-semibold tracking-wide">{site.name}</span>
      </Link>

      <nav aria-label="Dashboard" className="flex-1 overflow-y-auto">
        {/* Suspense shows the "fallback" (the menu with nothing highlighted) for
            the instant before the current address is known, then swaps in the
            highlighted one. Next.js needs this on pages whose address is only
            known when someone visits, like one website's editor. */}
        <Suspense fallback={<NavList pathname={null} />}>
          <ActiveNav />
        </Suspense>
      </nav>

      {/* The bottom group: Account settings, the light / dark switch and Sign out. */}
      <div className="grid gap-1 border-t border-line pt-3">
        <nav aria-label="Account">
          <Suspense fallback={<NavList pathname={null} items={accountItems} />}>
            <ActiveNav group="account" />
          </Suspense>
        </nav>

        <ThemeToggle />

        {/* Sign out is a plain form posted to the server (app/auth/signout/route.ts).
            It turns red on hover or focus, so it's clear it leaves (Miguelle, 2026-11-29). */}
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="flex min-h-11 w-full items-center gap-3 rounded-control px-3 font-medium text-fg-muted transition-colors hover:bg-danger/10 hover:text-danger focus-visible:bg-danger/10 focus-visible:text-danger"
          >
            <LogOut aria-hidden="true" className="size-5 shrink-0" />
            Sign out
          </button>
        </form>
      </div>

      <Suspense fallback={<div className="h-16 rounded-panel border border-line" />}>
        <AccountCard />
      </Suspense>
    </div>
  );
}

/** Who is signed in: their initials, name and business. */
async function AccountCard() {
  const customer = await getCurrentCustomer();
  return (
    <div className="rounded-panel border border-line p-3">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-raised font-semibold text-signal"
        >
          {initials(customer.name)}
        </span>
        <div className="min-w-0">
          <p className="font-medium break-words">{customer.name}</p>
          {/* A long business name wraps onto a second line instead of being cut off. */}
          <p className="text-sm break-words text-fg-muted">{customer.businessName || customer.email}</p>
        </div>
      </div>
    </div>
  );
}
