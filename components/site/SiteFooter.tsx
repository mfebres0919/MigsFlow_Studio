import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import logo from "@/public/images/brand/migsflow-wordmark-white.svg";
import CurrentYear from "@/components/marketing/CurrentYear";
import { socials } from "@/components/marketing/SiteFooter";
import FloatingIcon from "@/components/site/FloatingIcon";
import Button from "@/components/ui/Button";
import DemoLabel from "@/components/ui/DemoLabel";
import { site } from "@/lib/site";

// The end of the new pages (Miguelle, 2026-12-24): the closing call to action
// and the footer in one. Unlike the sections above it isn't a card: the deep
// blue fills the bottom of the page from edge to edge (".deep-end" in
// app/globals.css). One message, one button, the links, and the "migs flow"
// lettering huge and faint across the very bottom, like a signature.
//
// The older footer (components/marketing/SiteFooter.tsx) is still used by the
// pages that haven't been rebuilt; the social links are shared with it.

type FooterLink = { href: string; label: string; external?: boolean };

const columns: { title: string; links: FooterLink[] }[] = [
  {
    title: "Studio",
    links: [
      { href: "/templates", label: "Templates" },
      { href: "/pricing", label: "Pricing" },
      { href: "/#faq", label: "Questions" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Your account",
    links: [
      { href: "/signup", label: "Create an account" },
      { href: "/login", label: "Log in" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
  {
    title: "Need something custom?",
    links: [
      { href: "https://migsflow.com", label: "MigsFlow Web Design", external: true },
      { href: "https://migsflow.com/contact/", label: "Talk to us", external: true },
    ],
  },
];

const linkClass =
  "inline-flex min-h-8 items-center gap-1.5 text-fg-muted underline-offset-4 transition-colors duration-300 hover:text-fg hover:underline";

export default function SiteFooter() {
  return (
    <footer className="deep-end relative isolate overflow-hidden rounded-t-[2rem] sm:rounded-t-[3rem]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <FloatingIcon id="end-a" drawing="laptop" className="top-10 left-4 w-11 -rotate-12 md:top-12 md:left-[6%] md:w-16 xl:top-16 xl:left-[8%] xl:w-24" float="1" speed="0.4" wait="[animation-delay:0.3s,0.9s]" />
        <FloatingIcon id="end-b" drawing="laptop" className="top-14 right-4 w-9 rotate-12 md:top-14 md:right-[6%] md:w-12 xl:top-28 xl:right-[9%] xl:w-16" float="-0.8" speed="-0.3" wait="[animation-delay:0.6s,1.2s]" />
      </div>

      {/* The call to action */}
      <section aria-labelledby="end-title" className="mx-auto max-w-page px-5 pt-28 pb-20 text-center sm:px-8 sm:pt-36 sm:pb-28">
        <h2 id="end-title" data-reveal="words" className="mx-auto max-w-6xl font-heading text-hero text-balance md:max-xl:text-[6vw]">
          <span className="font-normal">You&rsquo;ve waited</span>{" "}
          {/* The waiting: a loading bar that rushes, gets stuck at 99%,
              wiggles, and finally finishes with a check, just as "online"
              comes up (".waiting" in app/globals.css). Decoration: the words
              say it all without it. */}
          <span aria-hidden="true" data-keep className="waiting">
            <span className="waiting-fill" />
            {/* "99%" is written by the CSS, so it never becomes part of the sentence. */}
            <span className="waiting-label" />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="waiting-check">
              <path d="m5 12.500 4.500 4.500L19 7.500" />
            </svg>
          </span>{" "}
          <span className="font-normal">long enough.</span> <br className="hidden md:block" />
          <span className="font-normal">Let&rsquo;s get</span> you{" "}
          {/* data-letters: comes up letter by letter, like "day one" in the hero. */}
          <em data-letters className="inline-block whitespace-nowrap">
            <span
              data-letters-text
              data-letters-colors="#ffffff,#8fe6ff"
              data-letters-delay="2.5" // waits for the loading bar to finish
              className="text-light-gradient -mb-[0.25em] inline-block pr-[0.06em] pb-[0.25em] font-accent text-[1.16em] leading-none font-normal tracking-[-0.03em]"
            >
              online
            </span>
          </em>
        </h2>
        <p data-reveal="rise" className="mx-auto mt-7 max-w-xl text-lead text-fg-muted">
          Your business is real. Your website should be too.
        </p>
        <div data-reveal="rise" className="mt-9 flex justify-center">
          <Button look="site" variant="light" href="/signup">
            Start for free
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </section>

      {/* The links */}
      <div className="mx-auto max-w-page px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-12 lg:grid-cols-[minmax(0,1.3fr)_repeat(3,auto)] lg:gap-x-20">
          <div className="col-span-2 max-w-xs lg:col-span-1">
            <p className="text-fg-muted">Websites for service businesses, ready for your name, your photos and your colors.</p>
            <ul role="list" className="mt-5 flex gap-3">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener"
                    className="grid size-11 place-items-center rounded-control border border-line transition-colors duration-300 hover:bg-white hover:text-[#00408f]"
                  >
                    {social.icon}
                    <span className="sr-only">{social.label} (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {columns.map((column, index) => (
            // On phones the last group spans both columns, its links side by side.
            <nav key={column.title} aria-labelledby={`end-links-${index}`} className="group/nav last:col-span-2 lg:last:col-span-1">
              <h3 id={`end-links-${index}`} className="font-heading font-semibold">
                {column.title}
              </h3>
              <ul role="list" className="mt-3 grid gap-1 text-[0.9375rem] group-last/nav:grid-cols-2 group-last/nav:gap-x-6 lg:group-last/nav:grid-cols-1">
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

        <div className="mt-12 flex flex-col items-start gap-4 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:pr-16">
          <p>
            © <CurrentYear /> {site.name}, by MigsFlow Web Design
          </p>
          <DemoLabel>Prototype: nothing here is for sale yet</DemoLabel>
        </div>
      </div>

      {/* The signature: the logo's lettering, running off the bottom edge. */}
      <div aria-hidden="true" className="pointer-events-none mt-10 px-4 sm:mt-14 sm:px-8">
        <Image src={logo} alt="" className="-mb-[4%] h-auto w-full opacity-[0.13]" />
      </div>
    </footer>
  );
}
