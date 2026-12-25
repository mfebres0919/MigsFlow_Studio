import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Eyebrow from "@/components/site/Eyebrow";
import FloatingIcon from "@/components/site/FloatingIcon";
import Button from "@/components/ui/Button";

// Who is behind Studio and why it exists (Miguelle, 2026-12-24: "very
// briefly"). It stands between the templates and the questions.
//
// The story is Miguelle's own: an old laptop that couldn't keep up, saving up
// at an internship, and buying a used one because that was enough to start
// with. It is also why little laptops float around the site. Here it is a waving hand
// instead, because this is Miguelle saying hello (Miguelle, 2026-12-24). Written in the
// first person because it is a personal note; the rest of the site says "we".
// These are Miguelle's own words, word for word: change nothing without asking.

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="mx-auto max-w-page scroll-mt-16 px-5 pt-section sm:px-8">
      <div className="grid items-center gap-10 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-12 lg:gap-20">
        <div className="mx-auto w-full max-w-md md:mt-10 md:max-w-none">
          {/* The dark brown shows only until the photo has loaded. */}
          <div data-reveal="card" className="group relative rounded-2xl bg-[#1b1613]">
            {/* The same shape in the brand gradient, peeking out from behind the photo. */}
            <span aria-hidden="true" className="bg-brand-gradient absolute inset-0 -translate-x-2.5 translate-y-2.5 rounded-2xl sm:-translate-x-5 sm:translate-y-5" />
            <Image
              src="/images/home/miguelle.webp"
              alt="Miguelle Febres, founder of MigsFlow, at a lecture hall desk with a graduation stole"
              width={880}
              height={1100}
              sizes="(min-width: 1280px) 460px, (min-width: 768px) 40vw, 90vw"
              className="relative h-auto w-full rounded-2xl"
            />
            {/* The note on the empty wall, with an arrow that draws itself toward
                Miguelle once it is on screen (".draw-note" in app/globals.css).
                Sizes are in cqw (hundredths of the photo's width), so it always
                points at the same spot. Decoration: the photo's alt text says who it is. */}
            <div aria-hidden="true" data-draw className="draw-note @container pointer-events-none absolute inset-0 text-white">
              <div className="absolute top-[9%] left-[33%] -rotate-6 font-accent text-[8.6cqw] leading-none whitespace-nowrap italic">
                <span>Hey,</span> <span>that&rsquo;s me!</span>
              </div>
              <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" className="absolute top-[15.500%] left-[52%] w-[24cqw]">
                <path pathLength="1" d="M8 8c-6 34 14 56 34 46 17-9 5-30-9-19-15 13 6 40 52 34" />
                <path pathLength="1" d="m68 54 19 14-15 17" />
              </svg>
            </div>
            {/* A hand waving hello on the corner of the photo; it waves again when the mouse rests on the photo. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <FloatingIcon
                id="about-hand"
                drawing="hand"
                // Up and out to the right, clear of the "Hey, that's me!" note.
                className="-top-11 -right-1 w-14 rotate-6 sm:-top-13 sm:-right-7 sm:w-18 lg:-top-16 lg:-right-13 lg:w-22"
                float="0.8"
                speed="0.25"
                wait="[animation-delay:0.7s,1.3s]"
              />
            </div>
          </div>
        </div>

        <div>
          <div data-reveal="left">
            <Eyebrow>Why we made this</Eyebrow>
          </div>
          <h2 id="about-title" data-reveal="words" className="mt-4 font-heading text-title text-balance">
            <span className="font-normal">All I needed was</span> a place{" "}
            {/* data-letters: comes up letter by letter, like "day one" in the hero. */}
            <em data-letters className="inline-block whitespace-nowrap">
              <span
                data-letters-text
                className="text-brand-gradient -mb-[0.25em] inline-block pr-[0.08em] pb-[0.25em] font-accent text-[1.14em] leading-none font-normal tracking-[-0.02em]"
              >
                to start.
              </span>
            </em>
          </h2>
          <div className="mt-6 grid max-w-xl gap-4 text-[1.0625rem] leading-relaxed text-fg-muted">
            <p data-reveal="rise">
              As a small business owner, I understand what it&rsquo;s like to have a vision <strong className="font-medium text-[#2b3450]">without the resources</strong> to fully bring it
              to life.
            </p>
            <p data-reveal="rise">
              When I first fell in love with web design, my old laptop could barely keep up. I couldn&rsquo;t afford a new one, so I
              saved up during my internship and bought a used one. It wasn&rsquo;t the best, but it gave me everything I needed to
              get started.
            </p>
            <p data-reveal="rise">
              That&rsquo;s why I created MigsFlow Studio — to give small business owners an affordable starting point without
              compromising on quality.
            </p>
            <p data-reveal="rise">
              <strong className="font-semibold text-fg">Being new doesn&rsquo;t mean you can&rsquo;t look professional online.</strong> You
              don&rsquo;t have to start big, and as your business grows,{" "}
              {/* The promise that matters most to Miguelle, so it glistens (".glisten" in app/globals.css). */}
              <span data-draw className="glisten font-semibold">
                we&rsquo;ll be here to grow with you.
              </span>
            </p>
          </div>
          {/* The signature, a thin vertical line, and what to do next (Miguelle:
              every section has a call to action). On narrow screens the
              question sits above its button; on very small phones the two
              halves stack and the line goes away. */}
          <div data-reveal="rise" className="mt-8 flex flex-col gap-6 min-[23.25rem]:flex-row min-[23.25rem]:items-center min-[23.25rem]:gap-3 sm:gap-4 lg:gap-7">
            <div className="shrink-0">
              {/* A signature, not a heading or a paragraph, so a plain div. */}
              <div className="font-accent text-[1.35rem] leading-none tracking-[-0.02em] whitespace-nowrap italic sm:text-[1.6rem] lg:text-[2rem]">Miguelle Febres</div>
              <p className="mt-2 text-sm text-fg-muted">Founder of MigsFlow</p>
            </div>
            <span aria-hidden="true" className="hidden w-px shrink-0 self-stretch bg-line-strong/50 min-[23.25rem]:block" />
            <div className="flex flex-col items-start gap-3 whitespace-nowrap xl:flex-row xl:items-center xl:gap-6">
              <h3 className="font-heading text-[1.0625rem] leading-tight font-semibold lg:text-xl xl:max-w-30 xl:whitespace-normal">Ready to get started?</h3>
              <Button look="site" href="/signup">
                Start for free
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
