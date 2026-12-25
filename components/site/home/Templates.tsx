import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Eyebrow from "@/components/site/Eyebrow";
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
    <section id="templates" aria-labelledby="templates-title" className="mx-auto max-w-page -scroll-mt-12 px-3 pt-section sm:px-8">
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

      <div data-reveal="rise" className="mt-12 flex flex-col items-center gap-5 px-2 text-center sm:mt-16">
        <p className="max-w-xl text-lead text-fg-muted">
          <strong className="font-semibold text-fg">More designs are on the way.</strong> Don&rsquo;t see your kind of business yet?
        </p>
        <Button look="site" variant="secondary" href="/contact">
          Tell us what you do
          <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </section>
  );
}
