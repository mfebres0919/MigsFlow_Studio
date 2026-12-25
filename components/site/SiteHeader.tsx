import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import logo from "@/public/images/brand/migsflow-logo-dark.svg";
import HeaderNav, { type HeaderLink } from "@/components/site/HeaderNav";
import HeaderScroll from "@/components/site/HeaderScroll";
import MobileNav from "@/components/site/MobileNav";
import Button from "@/components/ui/Button";

// The header of the new public look (Miguelle, 2026-12-24), redrawn to match
// the rest of the new pages:
// - "Get started" is the site button, so its hover color rises from the bottom;
// - at the top of the page it is flat, with no box around it. Once the page
//   is scrolled it draws together into a white pill with a thin line and a
//   light shadow (Miguelle, 2026-12-24), and the buttons in it round off to
//   match. HeaderScroll.tsx adds "data-scrolled"; the classes that start
//   with "group-data-scrolled/header:" react to it;
// - the two slanted strokes slide from link to link on hover (HeaderNav.tsx);
// - Miguelle's "migs flow / web design" logo (2026-12-24). It is the white
//   logo from migsflow.com (migsflow-logo(2).svg) recolored navy and cropped
//   to its artwork. The round "mf" mark is for the browser tab icon only.
// Light only, so there is no light/dark switch.
//
// The older header (components/marketing/SiteHeader.tsx) is still used by
// the pages that haven't been rebuilt.

const links: HeaderLink[] = [
  { href: "/templates", label: "Templates" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export default function SiteHeader() {
  return (
    // "sticky" keeps it at the top while the page scrolls under it.
    // "group/header" lets the pieces inside react to data-scrolled.
    <header data-site-header className="group/header sticky top-0 z-30 px-3 pt-3 sm:px-6">
      {/* From 1024px: three columns, the outer two equal, so the links sit in the exact middle. */}
      <div className="relative isolate mx-auto flex h-15 max-w-page items-center justify-between gap-4 px-3 transition-[max-width,padding] duration-600 ease-[cubic-bezier(0.5,0,0.15,1)] group-data-scrolled/header:pr-2 group-data-scrolled/header:pl-6 motion-reduce:transition-none sm:px-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:group-data-scrolled/header:max-w-[60rem] lg:group-data-scrolled/header:pr-3">
        {/* The floating bar itself: unseen at the top of the page, faded in
            once the page is scrolled. Solid white and no blur (blur
            behind a fixed bar is what made migsflow.com slow to scroll). */}
        <span
          aria-hidden="true"
          className="absolute inset-0 -z-10 scale-x-[1.015] rounded-full border border-line bg-ink opacity-0 shadow-[0_10px_30px_-14px_rgb(11_16_32/0.22)] transition-[opacity,scale] duration-500 ease-out group-data-scrolled/header:scale-x-100 group-data-scrolled/header:opacity-100 motion-reduce:transition-none"
        />

        <Link href="/" className="flex items-center gap-2.5 justify-self-start">
          <Image src={logo} alt="MigsFlow Web Design, home" width={126} height={40} className="h-10 w-auto" />
        </Link>

        {/* Suspense: the links read the page's address to mark the current
            page. For the instant before it is known, nothing is shown. */}
        <nav aria-label="Main" className="hidden lg:block">
          <Suspense fallback={null}>
            <HeaderNav links={links} />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <Link
            href="/login"
            className="hidden h-10 items-center px-3 text-[0.9375rem] font-medium text-fg-muted transition-colors duration-300 hover:text-fg lg:flex"
          >
            Log in
          </Link>
          {/* The wrapper does the hiding on small phones, so the button's own classes are never contradicted. */}
          <div className="hidden sm:block [&>a]:transition-[color,border-color,background-color,border-radius] [&>a]:duration-700 [&>a]:ease-in-out group-data-scrolled/header:[&>a]:rounded-[1.125rem] motion-reduce:[&>a]:transition-none">
            <Button look="site" size="sm" href="/signup">
              Get started
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
          <MobileNav links={links} />
        </div>
      </div>
      <HeaderScroll />
    </header>
  );
}
