import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FaqTabs, { type FaqGroup } from "@/components/marketing/landing/FaqTabs";
import SectionHeading from "@/components/marketing/landing/SectionHeading";
import DemoLabel from "@/components/ui/DemoLabel";

// "Questions": a short FAQ. Only answers Miguelle has already decided are
// here (2026-11-23). Ownership, refunds and terms are still open decisions
// (CLAUDE.md, "Decisions to make before selling"), so they are left out
// until they are settled.
//
// Two columns on wide screens: the heading and a way to ask more on the
// left, the questions on the right, in tabs by topic (FaqTabs.tsx), each
// opening smoothly (FaqList.tsx).

export default function LandingFaq({ hostingPrice, lowestPrice }: { hostingPrice: string; lowestPrice: string }) {
  // Grouped by topic, one tab each (FaqTabs.tsx; Miguelle, 2026-11-27).
  // Rewritten 2026-12-14 from Miguelle's review with ChatGPT: questions in a
  // small business owner's own words, five tabs. Every answer describes what
  // Studio does or what Miguelle has decided. Questions whose answers aren't
  // decided yet (cancelling hosting, switching templates, Google, visitor
  // counts, ownership, refunds) are left out until they are (CLAUDE.md).
  const groups: FaqGroup[] = [
    {
      label: "Getting started",
      items: [
        {
          q: "How does MigsFlow Studio work?",
          a: "Pick a design, fill in your business details, and publish. You see your website change as you type, so there are no surprises.",
        },
        {
          q: "Can I build my website with no technical experience?",
          a: "Yes. If you can fill out a form, you can build your website. There is no code and nothing to install.",
        },
        {
          q: "Is a one-page website enough for my business?",
          a: "For most small businesses, yes. One clear page tells customers what you do, shows your work and makes it easy to reach you. It's also quicker to set up and easy to read on a phone.",
        },
        {
          q: "Can I see what I'm buying before I pay?",
          a: "Yes. You can look through every template before you buy and see how it looks on a phone, a tablet and a computer.",
        },
        {
          q: "Can I try the editor before I buy?",
          a: "Yes. Create a free account and you get a practice website to play with.",
        },
        {
          q: "What should I have ready before I start?",
          a: "Your business name, what you offer, how customers can reach you, and a few photos. A logo and brand colors are nice to have, but you can add them later.",
        },
      ],
    },
    {
      label: "Customizing",
      items: [
        {
          q: "Will my website look good on phones?",
          a: "Yes. Every template adjusts to phones, tablets and computers on its own. You can check each one before you publish.",
        },
        {
          q: "Can I use a template made for a different industry?",
          a: "Yes. Every template has the sections most businesses need. Change the words, photos and colors and it's yours.",
        },
        {
          q: "What if I don't have reviews or photos yet?",
          a: "No problem. Hide those sections for now and turn them back on when you're ready. Nothing you typed is lost.",
        },
        {
          q: "Can I make changes after my website is live?",
          a: "Yes. Make your changes any time, then publish again. Customers keep seeing your current website until you do.",
        },
      ],
    },
    {
      label: "Pricing",
      items: [
        {
          q: "How much does it cost?",
          a: `Templates start at ${lowestPrice}, and you pay once. Hosting with us is optional, at ${hostingPrice} a month.`,
        },
        {
          q: "Are there any monthly costs?",
          a: `Only if you choose hosting with us (${hostingPrice} a month). The template is a one-time payment. If you want your own web address, like yourbusiness.com, you pay for that wherever you buy it.`,
        },
        {
          q: "Why choose MigsFlow Studio instead of Wix or Squarespace?",
          a: "Big website builders hand you a blank page and hundreds of options. Studio is for small business owners who just want it done: a finished, professional design, simple boxes to fill in, and one price for the template.",
        },
      ],
    },
    {
      label: "Hosting & domains",
      items: [
        {
          q: "Do I have to host my website with you?",
          a: "No. Hosting with us is optional. You can also take your website and host it yourself; looking after it is then up to you.",
        },
        {
          q: "How quickly can my website go live?",
          a: "As soon as your details are in, you can publish. There's no designer to wait on, so most of the time goes into gathering your words and photos.",
        },
        {
          q: "How will customers contact me through my website?",
          a: "Your phone number and email go on your page. With hosting, your contact form also works with no setup: messages arrive in your dashboard and your email.",
        },
        {
          q: "Can I connect a domain I already own?",
          a: "Yes, with hosting. Every hosted website also gets a free web address, so a domain of your own is optional.",
        },
        {
          q: "Is my website secure?",
          a: "Yes. Hosted websites come with a secure connection (the little padlock next to your web address) at no extra cost.",
        },
      ],
    },
    {
      label: "Support",
      items: [
        {
          q: "What if I get stuck?",
          a: "Send us a message through our Contact page. We'll get back to you within 24 to 48 business hours with how to move forward.",
        },
        {
          q: "What's the difference between MigsFlow Studio and MigsFlow Web Design?",
          a: "Studio is ready-made one-page websites you finish yourself. MigsFlow Web Design builds custom websites from scratch, including online stores, booking systems and custom features. If you need more than a template, that's the place to go: migsflow.com.",
        },
      ],
    },
  ];

  return (
    // Redesign (Miguelle, 2026-12-14): its own pale blue rounded panel, so
    // it doesn't run into the dark section above or the footer below. Second
    // pass ("still plain"): dot patches and a soft glow in the panel, a cyan
    // highlight in the title, a tilted "?" card like the How it works cards,
    // and open questions marked with a brand-blue edge.
    <div className="px-3 py-14 sm:px-4 sm:py-16">
    <section
      id="faq" // the header's "FAQ" link jumps here (/#faq)
      aria-labelledby="faq-title"
      className="faq-panel relative isolate mx-auto grid max-w-7xl scroll-mt-20 gap-10 overflow-clip rounded-4xl px-4 py-16 sm:px-10 sm:py-20 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16 lg:px-14"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="dot-patch absolute -top-10 -left-10 size-72" />
        <div className="dot-patch absolute -right-12 -bottom-12 size-80" />
        <div className="absolute top-1/2 right-0 h-96 w-96 -translate-y-1/2 rounded-full bg-pop/15 blur-3xl" />
      </div>

      {/* The left column stays in view while the questions scroll (the project's sticky-column rule). */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <SectionHeading
          id="faq-title"
          eyebrow="Questions"
          title={
            <>
              Questions? We&rsquo;ve got{" "}
              <span className="inline-block -rotate-2 rounded-full bg-pop px-[0.35em] text-pop-ink">answers</span>
            </>
          }
          text="Everything you need to know before getting your business online."
          align="left"
        />
        <Link
          href="/contact"
          className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-panel px-5 font-medium transition-colors hover:border-signal/50"
        >
          Ask us something else
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
        <div className="mt-6">
          <DemoLabel>Prototype: prices and terms are not final</DemoLabel>
        </div>

        {/* A tilted "?" card with a brand shape behind it, echoing the How it
            works cards. Decoration only; wide screens only. */}
        <div aria-hidden="true" className="relative mt-14 ml-6 hidden size-44 -rotate-6 lg:block">
          <span className="absolute inset-0 translate-x-3 translate-y-3 rounded-[1.75rem] bg-pop" />
          <span className="bg-brand-gradient relative grid size-full place-items-center rounded-[1.75rem] font-display text-8xl font-extrabold text-white shadow-2xl shadow-accent/30">
            ?
          </span>
        </div>
      </div>

      <FaqTabs groups={groups} />
    </section>
    </div>
  );
}
