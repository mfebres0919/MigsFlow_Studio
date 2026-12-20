import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MessageCircleQuestion, Sparkles } from "lucide-react";
import ContactForm from "@/components/marketing/ContactForm";
import { HeroWave } from "@/components/marketing/landing/Dividers";
import { socials } from "@/components/marketing/SiteFooter";

// "/contact": Studio's own contact page (Miguelle, 2026-12-14). For Studio
// questions only, so it doesn't mix with the contact page on migsflow.com
// (custom websites). The FAQ's "What if I get stuck?" points here, and we
// promise a reply within 24 to 48 business hours.
//
// Second design (same day, after two contact pages Miguelle liked), in
// Studio's own look:
// 1. A tall brand hero under the floating header, then Miguelle's wave.
// 2. The form on a white card that rises up into the hero on the left;
//    on the right a heading, four small info cards and the social links.
// 3. A closing brand-blue card: "Ready to get your business online?" with
//    the same buttons as the homepage hero.

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
  description:
    "Questions about MigsFlow Studio, or stuck on your website? Send us a message and we'll reply within 24 to 48 business hours.",
};

const CONTACT_EMAIL = "miguelle@migsflow.com";

const infoCards = [
  { icon: Clock, title: "Reply time", text: "24 to 48 business hours", href: null },
  { icon: Mail, title: "Email", text: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
  { icon: MessageCircleQuestion, title: "Quick answers", text: "Read our questions", href: "/#faq" },
  { icon: Sparkles, title: "Custom websites", text: "MigsFlow Web Design", href: "https://migsflow.com/contact/" },
];

export default function ContactPage() {
  return (
    <>
      {/* 1. The hero. */}
      <div className="-mt-21">
        <section
          aria-labelledby="contact-title"
          className="scheme-night hero-full relative isolate overflow-clip pt-32 pb-36 sm:pt-40 sm:pb-44"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <span className="absolute top-[30%] left-[8%] hidden size-12 -rotate-12 rounded-2xl border-2 border-signal/30 md:block" />
            <span className="absolute top-[22%] right-[10%] hidden size-9 rotate-12 rounded-xl bg-pop/70 md:block" />
            <span className="absolute right-[6%] bottom-[30%] hidden size-20 rounded-full border-10 border-accent/15 md:block" />
          </div>
          <div className="mx-auto max-w-3xl px-4 text-center motion-safe:animate-rise sm:px-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel/70 px-4 py-1.5 text-sm font-medium text-fg-muted">
              <span aria-hidden="true" className="size-2 rounded-full bg-signal" />
              Contact MigsFlow Studio
            </p>
            <h1
              id="contact-title"
              className="mt-7 font-display text-[2.4rem] leading-[1.15] font-extrabold tracking-tight text-balance sm:text-6xl"
            >
              Feel free to{" "}
              <span className="inline-block -rotate-2 rounded-full bg-brand-gradient px-[0.35em] text-white">reach out</span>
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-lg text-fg-muted sm:text-xl">
              Stuck on your website or have a question before you buy? Send us a message and we&apos;ll get back to you
              within 24 to 48 business hours.
            </p>
          </div>
        </section>
        <HeroWave />
      </div>

      {/* 2. The form (rising into the hero) and the contact details. */}
      <section aria-label="Send us a message" className="relative z-10 mx-auto -mt-44 max-w-6xl px-4 pb-20 sm:-mt-56 sm:px-6 sm:pb-24">
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
          <div className="relative">
            <span
              aria-hidden="true"
              className="absolute -top-4 -right-2 z-10 rotate-6 rounded-full bg-brand-gradient px-4 py-2 font-display text-sm font-extrabold text-white shadow-xl sm:-right-4"
            >
              We&apos;re here to help
            </span>
            <div className="rounded-4xl border border-line bg-panel p-6 shadow-[0_30px_70px_-30px_rgb(11_60_255/0.45)] sm:p-9 dark:bg-raised">
              <h2 className="font-display text-2xl font-extrabold tracking-tight">Leave us a message</h2>
              <p className="mt-2 mb-7 text-fg-muted">All fields are required.</p>
              <ContactForm />
            </div>
          </div>

          {/* On wide screens this column starts below the hero, beside the form. */}
          <div className="lg:pt-60">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Don&apos;t hesitate to <span className="text-accent dark:text-pop">get in touch</span>
            </h2>
            <p className="mt-4 text-lg text-fg-muted">
              Questions about templates, pricing or your account are all welcome. If you&apos;re stuck, tell us what you
              were trying to do and what happened.
            </p>

            <ul role="list" className="mt-8 grid gap-3">
              {infoCards.map(({ icon: Icon, title, text, href }) => {
                const external = href?.startsWith("http");
                const inner = (
                  <>
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-white transition-colors group-hover:bg-linear-to-r group-hover:from-[#0077c2] group-hover:to-accent group-hover:text-white">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display font-extrabold tracking-tight">{title}</span>
                      <span className="mt-0.5 block text-sm wrap-break-word text-fg-muted">{text}</span>
                    </span>
                  </>
                );
                const cardClass =
                  "group flex h-full items-center gap-4 rounded-3xl border border-line bg-panel p-4 transition-[border-color,translate] dark:bg-raised";
                return (
                  <li key={title}>
                    {href ? (
                      external ? (
                        <a href={href} target="_blank" rel="noopener" className={`${cardClass} hover:-translate-y-0.5 hover:border-accent motion-reduce:hover:translate-y-0`}>
                          {inner}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : href.startsWith("mailto:") ? (
                        <a href={href} className={`${cardClass} hover:-translate-y-0.5 hover:border-accent motion-reduce:hover:translate-y-0`}>
                          {inner}
                        </a>
                      ) : (
                        <Link href={href} className={`${cardClass} hover:-translate-y-0.5 hover:border-accent motion-reduce:hover:translate-y-0`}>
                          {inner}
                        </Link>
                      )
                    ) : (
                      <div className={cardClass}>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-7">
              <p className="font-display text-lg font-extrabold tracking-tight">Follow along</p>
              <ul role="list" className="flex gap-3">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener"
                      className="grid size-11 place-items-center rounded-full border border-line bg-panel text-fg-muted transition-[translate,color,border-color,background-color] hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-white motion-reduce:transition-none"
                    >
                      {social.icon}
                      <span className="sr-only">{social.label} (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Closing call to action: a brand-blue card like the Pricing page's
          custom-website banner, so it doesn't stack two waves on top of the
          footer's. */}
      <section aria-labelledby="contact-cta-title" className="px-3 pb-20 sm:px-4 sm:pb-24">
        <div className="blue-panel relative isolate mx-auto max-w-7xl overflow-clip rounded-4xl px-6 py-16 text-center text-white sm:px-12 sm:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <span className="absolute -top-16 -left-12 size-60 rounded-full border-14 border-white/10" />
            <span className="absolute -right-10 -bottom-14 h-44 w-28 rotate-12 rounded-4xl border border-white/20 bg-white/5" />
            <span className="absolute top-12 right-[14%] hidden size-9 rotate-12 rounded-xl bg-pop/70 md:block" />
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium">
            <span aria-hidden="true" className="size-2 rounded-full bg-pop" />
            No code and no designer needed
          </p>
          <h2
            id="contact-cta-title"
            className="mx-auto mt-6 max-w-3xl font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl sm:leading-tight"
          >
            Ready to get your business{" "}
            <span className="inline-block -rotate-2 rounded-full bg-white px-[0.35em] text-accent">online?</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/90">
            Pick a design, add your details and publish. Your one-page website can be ready as soon as your words and
            photos are.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/templates"
              className="group inline-flex h-14 items-center gap-3 rounded-full bg-white pr-2 pl-6 font-semibold text-accent shadow-[0_16px_40px_-12px_rgb(7_11_31/0.45)] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              Browse templates
              <span className="grid size-10 place-items-center rounded-full bg-brand-gradient text-white transition-transform group-hover:rotate-45 motion-reduce:transition-none">
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </span>
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-14 items-center gap-2 rounded-full border border-white/40 px-6 font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
            >
              Try the editor
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
