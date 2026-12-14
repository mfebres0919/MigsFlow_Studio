import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, LifeBuoy, LogOut } from "lucide-react";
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
        <span className="font-display text-base font-extrabold tracking-tight">{site.name}</span>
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

      {/* Help, in the spot the examples used for "Upgrade" (2026-12-14): the
          Studio contact page, with the promised reply time. */}
      <div className="blue-panel relative overflow-hidden rounded-3xl p-4 text-white">
        <span aria-hidden="true" className="absolute -top-6 -right-6 size-20 rounded-full border-8 border-white/10" />
        <span className="grid size-9 place-items-center rounded-xl bg-white/15 text-white">
          <LifeBuoy aria-hidden="true" className="size-5" />
        </span>
        <p className="mt-3 font-display font-extrabold tracking-tight">Need a hand?</p>
        <p className="mt-1 text-sm text-white/90">We reply within 24 to 48 business hours.</p>
        <Link
          href="/contact"
          className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-[#0b1020] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
        >
          Contact us
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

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
            className="flex min-h-11 w-full items-center gap-3 rounded-full px-4 font-medium text-fg-muted transition-colors hover:bg-danger/10 hover:text-danger focus-visible:bg-danger/10 focus-visible:text-danger"
          >
            <LogOut aria-hidden="true" className="size-5 shrink-0" />
            Sign out
          </button>
        </form>
      </div>

      <Suspense fallback={<div className="h-16 rounded-2xl bg-raised" />}>
        <AccountCard />
      </Suspense>
    </div>
  );
}

/** Who is signed in: their initials, name and business. */
async function AccountCard() {
  const customer = await getCurrentCustomer();
  return (
    <div className="rounded-2xl bg-raised p-3">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-semibold text-white"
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
