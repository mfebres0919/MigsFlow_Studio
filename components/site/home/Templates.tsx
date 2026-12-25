import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Eyebrow from "@/components/site/Eyebrow";
import FloatingIcon from "@/components/site/FloatingIcon";
import Button from "@/components/ui/Button";
import type { Template } from "@/lib/types";

// The templates on the new homepage (Miguelle, 2026-12-24). "See more
// designs" in "How it works" leads here (#templates).
//
// - Only Miguelle's own two templates for now (Miguelle: "show only the
//   two"); the basic placeholder ones are left out.
// - Two cards side by side, each in its own soft color: the name on top, and
//   the website rising out of the card's bottom edge. (One wide card per
//   template came before; right after "How it works" it looked like the same
//   layout twice. The very first version, heading on the left and staggered
//   pictures, felt empty.)
// - Pointing at a card, or reaching its buttons with the Tab key, glides
//   through the whole website from top to bottom; on touch screens scrolling
//   does it. Real screenshots, no drawn devices.
// - The hero's little laptops float beside the heading and beside the closing
//   line (Miguelle: they give it more personality).
// - No prices on purpose: Miguelle will decide the pricing later.
//
// To add a template: put its id here with a full-length picture,
// public/images/templates/<id>/full.webp (1100px wide), and its soft color.
const shown = [
  { id: "cleaning-clearline", height: 4878, tint: "bg-[#dff5dc]" },
  { id: "cleaning-brighthaven", height: 4646, tint: "bg-[#dbe7ff]" },
];

const kinds: Record<Template["industry"], string> = {
  cleaning: "For cleaning companies",
  moving: "For moving companies",
  nonprofit: "For nonprofits",
};

export default function Templates({ templates }: { templates: Template[] }) {
  const cards = shown.flatMap((card) => {
    const template = templates.find((entry) => entry.id === card.id);
    return template ? [{ ...card, template }] : [];
  });

  return (
    <section id="templates" aria-labelledby="templates-title" className="relative mx-auto max-w-page -scroll-mt-12 px-3 pt-section sm:px-8">
      {/* The floating laptops: decoration, in the empty space beside the heading. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-section">
        <FloatingIcon id="tpl-a" drawing="laptop" className="-top-3 left-6 w-10 -rotate-12 md:top-2 md:left-[4%] md:w-13 xl:top-6 xl:left-[7%] xl:w-20" float="1" speed="0.2" wait="[animation-delay:0.3s,0.9s]" />
        <FloatingIcon id="tpl-b" drawing="laptop" className="-top-5 right-6 w-8 rotate-12 md:-top-2 md:right-[4%] md:w-11 xl:-top-2 xl:right-[8%] xl:w-14" float="-0.7" speed="-0.15" wait="[animation-delay:0.5s,1.1s]" />
        <FloatingIcon id="tpl-c" drawing="laptop" className="top-36 right-[15%] hidden w-11 -rotate-6 xl:block" float="1.4" speed="0.3" wait="[animation-delay:0.7s,1.3s]" />
      </div>

      <div className="mx-auto max-w-3xl px-2 text-center">
        <div data-reveal="fade">
          <Eyebrow>Templates</Eyebrow>
        </div>
        <h2 id="templates-title" data-reveal="words" className="mt-4 font-heading text-title text-balance">
          <span className="font-normal">Find the one that</span> feels like{" "}
          {/* data-letters: comes up letter by letter, like "day one" in the hero. */}
          <em data-letters className="inline-block whitespace-nowrap">
            <span
              data-letters-text
              className="text-brand-gradient -mb-[0.25em] inline-block pr-[0.08em] pb-[0.25em] font-accent text-[1.14em] leading-none font-normal tracking-[-0.02em]"
            >
              you
            </span>
          </em>
        </h2>
        <p data-reveal="rise" className="mx-auto mt-5 max-w-xl text-lead text-fg-muted">
          Every one is a complete website, ready for your name, your photos and your colors.
        </p>
      </div>

      <ul role="list" className="mt-10 grid gap-5 sm:mt-14 md:grid-cols-2 lg:gap-7">
        {cards.map(({ template, height, tint }) => (
          <li key={template.id} data-reveal="card">
            <article aria-labelledby={`design-${template.id}`} className={`group flex h-full flex-col overflow-hidden rounded-2xl ${tint}`}>
              <div className="p-6 sm:p-8 sm:pb-6 lg:p-10 lg:pb-6">
                <p className="text-sm font-semibold text-fg-muted">{kinds[template.industry]}</p>
                <h3 id={`design-${template.id}`} className="mt-1 font-heading text-title">
                  {template.name}
                </h3>
                <p className="mt-3 text-fg-muted lg:min-h-12">{template.summary}</p>
              </div>

              {/* The call to action: under the words on wider screens; on phones after
                  the website, once it has been seen (Miguelle). */}
              <div className="flex flex-wrap gap-3 px-6 pb-7 max-md:order-last max-md:pt-6 sm:px-8 lg:px-10 lg:pb-9">
                <Button look="site" href={`/signup?next=${encodeURIComponent(`/dashboard/try/${template.id}`)}`}>
                  Try it free
                  <span className="sr-only">: {template.name}</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
                <Button look="site" variant="secondary" href={`/templates/${template.id}`}>
                  See the details
                  <span className="sr-only"> of {template.name}</span>
                </Button>
              </div>

              {/* The website. A mouse shortcut to the details page: the button
                  above it does the same for keyboards and screen readers. */}
              <Link
                href={`/templates/${template.id}`}
                tabIndex={-1}
                aria-hidden="true"
                className="pan-window showcase-frame relative mx-4 block h-[20rem] overflow-hidden rounded-panel bg-white transition-[translate] duration-700 ease-out group-hover:-translate-y-2 motion-reduce:transition-none sm:mx-8 md:mt-auto md:-mb-2 md:h-[25rem] md:rounded-b-none lg:mx-10 lg:h-[33rem]"
              >
                <span data-scrub="pan" className="absolute inset-x-0 top-0 block">
                  <Image
                    src={`/images/templates/${template.id}/full.webp`}
                    alt=""
                    width={1100}
                    height={height}
                    sizes="(min-width: 1280px) 490px, (min-width: 768px) 42vw, 90vw"
                    className="pan-picture block h-auto w-full"
                  />
                </span>
              </Link>
            </article>
          </li>
        ))}
      </ul>

      <div className="relative mt-12 sm:mt-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 max-lg:hidden">
        <FloatingIcon id="tpl-d" drawing="laptop" className="top-6 left-[9%] w-14 rotate-12" float="-0.9" speed="0.2" wait="[animation-delay:0.3s,0.9s]" />
        <FloatingIcon id="tpl-e" drawing="laptop" className="top-2 right-[8%] w-18 -rotate-12" float="1.1" speed="-0.2" wait="[animation-delay:0.5s,1.1s]" />
      </div>
      <div data-reveal="rise" className="flex flex-col items-center gap-5 px-2 text-center">
        <p className="max-w-xl text-lead text-fg-muted">
          <strong className="font-semibold text-fg">More designs are on the way.</strong> Don&rsquo;t see your kind of business yet?
        </p>
        <Button look="site" variant="secondary" href="/contact">
          Tell us what you do
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
      </div>
    </section>
  );
}
