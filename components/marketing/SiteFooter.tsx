import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import mark from "@/public/images/brand/migsflow-mark.svg";
import CurrentYear from "@/components/marketing/CurrentYear";
import { HeroWave } from "@/components/marketing/landing/Dividers";
import DemoLabel from "@/components/ui/DemoLabel";
import { industries, showTemplateCategories } from "@/lib/industries";
import { site } from "@/lib/site";

// The footer on every public page. It follows the footer of migsflow.com
// (Miguelle, 2026-11-23: "an extension of each other"): brand, a short line
// and round social buttons on the left, link columns on the right, then a
// giant line of Orbitron with a round gradient "bubble" button over it, all
// over the same twinkling stars. The words are Studio's own.

type FooterLink = { href: string; label: string; external?: boolean };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Templates",
    links: [
      { href: "/templates", label: "All templates" },
      ...(showTemplateCategories
        ? industries.map((industry) => ({ href: `/templates/industry/${industry.slug}`, label: industry.label }))
        : []),
    ],
  },
  {
    title: "Studio",
    links: [
      { href: "/", label: "Home" },
      { href: "/pricing", label: "Pricing" },
      { href: "/contact", label: "Contact" },
      { href: "/login", label: "Log in" },
      { href: "/signup", label: "Create an account" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
  {
    title: "MigsFlow",
    links: [
      { href: "https://migsflow.com", label: "Custom websites", external: true },
      { href: "https://migsflow.com/pricing/", label: "Pricing", external: true },
      { href: "https://migsflow.com/contact/", label: "Contact", external: true },
    ],
  },
];

// The same two accounts as the main site's footer. The icons are the main site's own drawings.
export const socials = [
  {
    href: "https://www.instagram.com/migsflow.web/",
    label: "Instagram",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4.5">
        <path d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9A5.5 5.5 0 0 1 16.5 22h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2Z" stroke="currentColor" strokeWidth="2" />
        <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="currentColor" strokeWidth="2" />
        <path d="M17.2 6.8h.01" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "https://www.tiktok.com/@migs.flow",
    label: "TikTok",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-4.5">
        <path d="M16.5 3c.3 2.2 1.5 3.6 3.5 3.9v2.6c-1.3.1-2.5-.3-3.5-1v5.9a5.2 5.2 0 1 1-5.2-5.2c.3 0 .5 0 .8.1v2.7a2.5 2.5 0 1 0 1.7 2.4V3h2.7Z" fill="currentColor" />
      </svg>
    ),
  },
];

const linkClass =
  "inline-flex items-center gap-1.5 text-sm text-fg-muted transition-[color,translate] hover:translate-x-0.5 hover:text-fg motion-reduce:transition-none";

export default function SiteFooter() {
  return (
    // Redesign (Miguelle, 2026-12-14): a brand band, pale blue in light mode
    // and deep navy in dark mode (".scheme-night"), with a huge faded
    // "STUDIO" behind it, so the page ends on a strong brand block.
    // Miguelle's wave rises into the footer on every public page (2026-12-14).
    <>
    <HeroWave flip />
    <footer className="scheme-night night-band relative isolate overflow-clip px-4 pt-14 pb-8 sm:px-6 sm:pt-16">
      <p
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.18em] -z-10 text-center font-display text-[22vw] leading-none font-extrabold tracking-tight text-fg/[0.05] select-none"
      >
        STUDIO
      </p>

      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image src={mark} alt="" width={36} height={36} />
              <span className="font-display text-lg font-semibold tracking-wide">{site.name}</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-fg-muted">
              Ready-made one-page websites for small business owners. Pick a design, add your details, and publish.
              Made by MigsFlow Web Design.
            </p>
            <ul role="list" className="mt-5 flex gap-3">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener"
                    className="grid size-11 place-items-center rounded-full border border-line bg-panel text-fg-muted shadow-lg shadow-accent/10 transition-[translate,color,border-color] hover:-translate-y-0.5 hover:border-signal/50 hover:text-fg motion-reduce:transition-none"
                  >
                    {social.icon}
                    <span className="sr-only">{social.label} (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>

            {/* Who is behind Studio: the badge that used to sit in the homepage
                hero, moved here when the hero changed (Miguelle, 2026-11-29). */}
            <a
              href="https://migsflow.com"
              target="_blank"
              rel="noopener"
              className="group mt-6 inline-flex items-center gap-3 rounded-full border border-line bg-panel/85 py-2 pr-5 pl-2 shadow-sm transition-colors hover:border-signal/50"
            >
              <Image src={mark} alt="" width={36} height={36} />
              <span className="text-sm leading-tight">
                <span className="block text-fg-muted">Designed and built by</span>
                <span className="flex items-center gap-1.5 font-semibold">
                  MigsFlow Web Design
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </span>
              </span>
              <span className="sr-only"> (opens migsflow.com in a new tab)</span>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-8 sm:grid-cols-3 lg:gap-x-16">
            {columns.map((column) => (
              <nav key={column.title} aria-labelledby={`footer-${column.title}`}>
                <h2 id={`footer-${column.title}`} className="font-medium">
                  {column.title}
                </h2>
                <ul role="list" className="mt-4 grid gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      {link.external ? (
                        <a href={link.href} target="_blank" rel="noopener" className={linkClass}>
                          {link.label}
                          <ArrowUpRight aria-hidden="true" className="size-3.5" />
                          <span className="sr-only"> (opens migsflow.com in a new tab)</span>
                        </a>
                      ) : (
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* The giant line and the bubble (the main site's "LET'S COLLABORATE").
            On wide screens the bubble sits on top of the words; on phones it
            sits under them. */}
        <div className="relative mt-16 grid place-items-center py-8 sm:mt-20 sm:py-14">
          <p
            aria-hidden="true"
            className="text-center font-display text-[clamp(2.4rem,9vw,5.25rem)] leading-none font-extrabold tracking-tight uppercase sm:whitespace-nowrap"
          >
            Let&rsquo;s build yours
          </p>
          <Link
            href="/templates"
            className="bg-brand-gradient mt-8 grid size-36 place-items-center rounded-full text-center font-display text-sm tracking-wide font-extrabold text-white uppercase shadow-[0_24px_60px_-10px_rgb(11_60_255/0.4)] transition-transform hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transition-none sm:absolute sm:top-1/2 sm:left-1/2 sm:mt-0 sm:size-[clamp(9.5rem,17vw,13rem)] sm:-translate-1/2 sm:text-base sm:hover:translate-y-[-60%]"
          >
            Browse
            <br />
            templates
          </Link>
        </div>

        <div className="mt-10 flex flex-col items-center gap-3 text-center text-sm text-fg-muted sm:mt-14">
          <DemoLabel>Prototype: nothing here is for sale yet</DemoLabel>
          <p>
            © <CurrentYear /> {site.name} · A MigsFlow Web Design product
          </p>
        </div>
      </div>
    </footer>
    </>
  );
}
