import { ArrowRight } from "lucide-react";
import Eyebrow from "@/components/site/Eyebrow";
import FloatingIcon from "@/components/site/FloatingIcon";
import FaqBrowser, { type FaqTopic } from "@/components/site/home/FaqBrowser";
import Button from "@/components/ui/Button";

// The questions on the new homepage (Miguelle, 2026-12-24): one bright sky-blue
// panel (".faq-sky") with floating speech bubbles,
// as wide as the "How it works" card. The heading is centered; under it, the
// topics and a way to ask something else on the left, the questions on the right
// (FaqBrowser.tsx). The structure is from Miguelle's layout library (faq-01
// and faq-03).
//
// Fewer questions and shorter answers than the older FAQ, so nobody is
// overwhelmed. Every answer describes what Studio does today or what
// Miguelle has decided. Left out until Miguelle decides (CLAUDE.md):
// exact prices, ownership, refunds, and what happens when hosting stops.

const topics: FaqTopic[] = [
  {
    id: "start",
    label: "Getting started",
    items: [
      {
        q: "Can I do this if I’m not good with computers?",
        a: "Yes. If you can fill out a form, you can build your website. You type in simple boxes and see it change right away.",
      },
      {
        q: "I’m just starting out. Is this for me?",
        a: "Yes, that’s who we made it for. No logo, photos or reviews yet? Hide those parts and turn them on when you’re ready.",
      },
      {
        q: "What should I have ready?",
        a: "Your business name, what you offer and how people can reach you. Photos help, but you can add them later.",
      },
      {
        q: "Can I try it before I pay?",
        a: "Yes. A free account comes with a practice website, so you can put your own name and photos in first.",
      },
    ],
  },
  {
    id: "yours",
    label: "Making it yours",
    items: [
      {
        q: "What can I change?",
        a: "Your words, photos, colors and logo, and which sections show. The design takes care of the rest, so it always looks right.",
      },
      {
        q: "There’s no design for my kind of business. Can I still use one?",
        a: "Yes. Every design has the sections most service businesses need. Change the words and photos and it’s yours.",
      },
      {
        q: "Will it look good on phones?",
        a: "Yes, on phones, tablets and computers. You can check all three before you publish.",
      },
      {
        q: "Is one page enough?",
        a: "For most small businesses, yes. One clear page says what you do, shows your work and makes it easy to call you.",
      },
    ],
  },
  {
    id: "live",
    label: "Going live",
    items: [
      {
        q: "How soon can my website be online?",
        a: "As soon as your details are in. There’s no designer to wait for: when it looks right, you press Publish.",
      },
      {
        q: "Can I change it after it’s live?",
        a: "Yes, any time. Customers keep seeing your current website until you publish the new version.",
      },
      {
        q: "Can I use my own web address?",
        a: "Yes, if you host your website with us. You also get a free web address, so having your own is optional.",
      },
      {
        q: "How will customers reach me?",
        a: "Your phone number and email are on the page. If you host with us, messages from your contact form come to your email too.",
      },
    ],
  },
  {
    id: "help",
    label: "Cost and help",
    items: [
      {
        q: "Are there monthly costs?",
        a: "Only if you want us to host your website. The design itself is a one-time payment, and you see the price before you pay.",
      },
      {
        q: "What if I get stuck?",
        a: "Send us a message. We’ll get back to you within 24 to 48 business hours with how to move forward.",
      },
      {
        q: "What if I need more than a template?",
        a: "Our web design team builds custom websites, online stores and booking systems. Tell us what you need and we’ll point you the right way.",
      },
    ],
  },
];

export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-4 px-2 pt-section sm:px-4">
      <div className="faq-sky relative overflow-hidden rounded-2xl">
        <div className="relative mx-auto max-w-page px-4 py-14 sm:px-8 sm:py-20">
          {/* The floating bubbles: decoration, in the empty space beside the heading. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <FloatingIcon id="faq-a" drawing="question" className="top-16 left-10 w-9 -rotate-12 md:top-16 md:left-[6%] md:w-14 lg:left-[10%] lg:w-20" float="1" speed="0.12" wait="[animation-delay:0.3s,0.9s]" />
            <FloatingIcon id="faq-b" drawing="answer" className="top-12 right-8 w-8 rotate-12 md:top-14 md:right-[6%] md:w-12 lg:right-[11%] lg:w-16" float="-0.8" speed="-0.12" wait="[animation-delay:0.6s,1.2s]" />
            <FloatingIcon id="faq-c" drawing="question" className="top-40 right-[5%] hidden w-10 -rotate-6 lg:block" float="1.4" speed="0.4" wait="[animation-delay:0.8s,1.4s]" />
          </div>

          <div className="relative mx-auto max-w-3xl text-center">
            <div data-reveal="fade">
              <Eyebrow>Questions</Eyebrow>
            </div>
            <h2 id="faq-title" data-reveal="words" className="mt-4 font-heading text-title text-balance">
              <span className="font-normal">Good questions,</span> straight{" "}
              {/* data-letters: comes up letter by letter, like "day one" in the hero. */}
              <em data-letters className="inline-block whitespace-nowrap">
                <span
                  data-letters-text
                  className="text-brand-gradient -mb-[0.25em] inline-block pr-[0.08em] pb-[0.25em] font-accent text-[1.14em] leading-none font-normal tracking-[-0.02em]"
                >
                  answers
                </span>
              </em>
            </h2>
          </div>
          <FaqBrowser
            topics={topics}
            more={
              <div className="rounded-panel bg-white p-5">
                <h3 className="font-heading text-lg font-semibold">Still wondering?</h3>
                <p className="mt-1 text-[0.9375rem] text-fg-muted">Ask us. A real person will answer.</p>
                <div className="mt-4 grid">
                  <Button look="site" href="/contact">
                    Ask a question
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
