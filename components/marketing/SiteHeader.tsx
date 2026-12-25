import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import mark from "@/public/images/brand/migsflow-mark.svg";
import MarketingNavLinks, { NavLinkList } from "@/components/marketing/MarketingNavLinks";
import MobileMenu from "@/components/marketing/MobileMenu";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { site } from "@/lib/site";

// The header on every public page: a floating bar holding the brand, two
// links ("All templates", which opens a menu of template types, and
// "Pricing"), then Log in, "Get started" (create an account; it replaced "Open the demo"
// on 2026-11-28, when the dashboard started needing an account) and the light/dark switch
// (Miguelle, 2026-11-27: "consolidate it"). The links live in MarketingNavLinks.tsx;
// below 1024px they move into MobileMenu.tsx (a menu like migsflow.com's, 2026-11-29).

// The main call to action: neon cyan with navy text (redesign 2026-12-14),
// and an arrow that slides forward on hover.
const cta =
  "group inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-gradient px-4 text-sm font-semibold text-white shadow-[0_8px_24px_-8px_rgb(11_60_255/0.5)] transition-transform hover:-translate-y-px motion-reduce:transition-none";

type SiteHeaderProps = {
  /** False on the new light-only pages (2026-12-24): they have no dark mode to switch to. */
  themeToggle?: boolean;
  /**
   * False shows the logo by itself, without "MigsFlow Studio" beside it
   * (Miguelle, 2026-12-24: the Orbitron name clashed with the new look's fonts).
   */
  brandName?: boolean;
};

export default function SiteHeader({ themeToggle = true, brandName = true }: SiteHeaderProps) {
  return (
    // "sticky" keeps the bar at the top while the page scrolls under it.
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
      {/* The bar itself: nearly solid. No blur behind it: blurring the page on
          every frame of a scroll is what made the page lag (2026-11-23). */}
      {/* Redesign (Miguelle, 2026-12-14: match the rest of the site): white
          in light mode and deep navy in dark mode, like the hero it floats on,
          with a faint cyan edge and a cyan "Get started". */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-line bg-panel/95 dark:bg-band/95 py-2 pr-2 pl-4 shadow-[0_12px_40px_-12px_rgb(7_11_31/0.6)] ring-1 ring-pop/10">
        <Link href="/" className="flex items-center gap-2.5 rounded-full pr-2">
          {brandName ? (
            <>
              <Image src={mark} alt="" width={30} height={30} />
              <span className="font-display text-sm font-semibold tracking-wide sm:text-base">{site.name}</span>
            </>
          ) : (
            // The logo by itself, a little larger. Its alt text is the link's name for screen readers.
            <Image src={mark} alt={`${site.name} home`} width={38} height={38} />
          )}
        </Link>

        {/* Screens 1024px and up (below that the bar wraps onto two lines): the links in the bar. Suspense shows the same links,
            unmarked, for the instant before the current address is known. */}
        <nav aria-label="Main" className="hidden lg:block">
          <Suspense fallback={<NavLinkList />}>
            <MarketingNavLinks />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2">
          {/* Log in: a quiet text link beside the main button on wide screens; in the menu on narrower ones. */}
          <div className="hidden lg:block">
            <Link
              href="/login"
              className="flex h-10 items-center rounded-full px-3 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
            >
              Log in
            </Link>
          </div>

          {/* The wrapper does the hiding on phones, so the button's own classes are never contradicted. */}
          <div className="hidden sm:block">
            <Link href="/signup" className={cta}>
              Get started
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>
          </div>

          {themeToggle && <ThemeToggle variant="icon" />}

          {/* Phones and tablets: the menu button and its drop-down panel (like migsflow.com's). */}
          {/* Suspense: the menu reads the address (to mark the current page). For
              the instant before that's known, a same-size placeholder holds its place. */}
          <Suspense fallback={<span aria-hidden="true" className="block size-10 rounded-full border border-line lg:hidden" />}>
            <MobileMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
