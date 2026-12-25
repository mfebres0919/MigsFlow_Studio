import { ArrowDown, ArrowRight } from "lucide-react";
import Eyebrow from "@/components/site/Eyebrow";
import FloatingIcon from "@/components/site/FloatingIcon";
import Button from "@/components/ui/Button";
import HeroShowcase from "@/components/site/home/HeroShowcase";
import Reasons from "@/components/site/home/Reasons";

// The homepage hero of the new public look (Miguelle, 2026-12-24).
//
// Centered words on the plain white page. The only color is a soft blue
// gradient behind the big picture, never behind the words.
//
// The message, from Miguelle (2026-12-24): we understand what it's like not
// to be able to afford things, and people who are just starting still deserve
// to be online and look credible while they build. Say it with respect:
// never "cheap" or "affordable".
//
// The headline:
// - appears word by word (components/motion/ScrollMotion.tsx);
// - is not bold all the way through: the joining words are regular weight,
//   like the "lifting a finger" in Clearline's headline;
// - ends in "day one" in the logo's italic and the MigsFlow gradient, its letters coming up one by
//   one (Miguelle, 2026-12-24).
//
// Little laptops float beside the words (components/site/FloatingIcon.tsx).
//
// Under the buttons: one large, real screenshot of a website, with a small
// row of trade tabs above it (Cleaning, Moving, Landscaping) that swap the
// picture. No drawn phone or browser around it. It rises in under the
// buttons and grows slightly as the page scrolls. The spaces above it are
// kept tight on purpose, so as much of the picture as possible shows on the
// first screen of a laptop. The tabs and the picture
// are components/site/home/HeroShowcase.tsx, the only part of the hero that
// runs in the browser; every word it shows is in the "showcase" list below.
//
// No prices here for now: Miguelle will decide the pricing later.
//
// Tried and dropped the same day, don't bring back: a blue stage with a
// browser and phone frame ("cartoonish"), a drawing of the editing panel, two
// columns of sliding phones, Orbitron headings, a tilted gradient pill, a dot
// grid, a blue panel with slanted bands, an underline, beams of light from
// the top. (The phone pictures in public/images/home/ and
// components/site/PhoneFrame.tsx are still there, unused.)

/** One tab of the showcase and the picture it shows. */
export type ShowcaseItem = {
  /** A short name used in the page's ids: "cleaning". */
  id: string;
  /** The word on the tab. */
  label: string;
  /** The picture, 1600 x 1000 (16:10), in public/images/home/. */
  src: string;
  /** What the picture shows, for people who can't see it. Under 125 characters. */
  alt: string;
  /** The sentence under the picture. */
  caption: string;
  /** Only for a real Studio template: where to see it in the shop. */
  link?: { href: string; label: string };
};

// The pictures in the showcase, in tab order. The first one shows when the
// page opens. Every picture is a sample business, and the caption says so.
const showcase: ShowcaseItem[] = [
  {
    id: "cleaning",
    label: "Cleaning",
    src: "/images/home/showcase-cleaning.webp",
    alt: "Bright Haven cleaning website: headline Professional Cleaning You Can Count On, over a cleaner wiping a kitchen counter",
    caption: "Bright Haven, a Studio template. Sample business shown.",
    link: { href: "/templates/cleaning-brighthaven", label: "View this template" },
  },
  // [PLACEHOLDER]: not a Studio template yet. No link and no buying words until it is.
  {
    id: "moving",
    label: "Moving",
    src: "/images/home/showcase-moving.webp",
    alt: "Moving company website in red and white: headline Stress Free Moves Across Houston, over movers carrying boxes to a truck",
    caption: "A moving company design by MigsFlow. Sample business shown.",
  },
  // [PLACEHOLDER]: not a Studio template yet. No link and no buying words until it is.
  {
    id: "landscaping",
    label: "Landscaping",
    src: "/images/home/showcase-landscaping.webp",
    alt: "Landscaping website: headline Landscaping Done Right, over a house with a flowering front garden and three garden photos",
    caption: "A landscaping design by MigsFlow. Sample business shown.",
  },
];

export default function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative mx-auto max-w-page px-5 pt-8 pb-20 sm:px-8 sm:pt-12 sm:pb-28">
      {/* The floating laptops: decoration. They keep to the empty space beside the words. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <FloatingIcon
          drawing="laptop"
          id="laptop-a"
          className="top-24 left-3 w-9 -rotate-12 md:top-28 md:left-[2%] md:w-12 xl:left-[7%] xl:w-20"
          float="1"
          speed="0.45"
          wait="[animation-delay:1.3s,1.9s]"
        />
        <FloatingIcon
          drawing="laptop"
          id="laptop-b"
          className="top-40 right-3 w-8 rotate-12 md:top-24 md:right-[2%] md:w-11 xl:top-20 xl:right-[8%] xl:w-14"
          float="-0.7"
          speed="-0.3"
          wait="[animation-delay:1.5s,2.1s]"
        />
        <FloatingIcon
          drawing="laptop"
          id="laptop-c"
          className="top-80 right-[14%] hidden w-11 -rotate-6 xl:block"
          float="1.4"
          speed="0.6"
          wait="[animation-delay:1.7s,2.3s]"
        />
      </div>

      <div className="mx-auto max-w-4xl text-center">
        <div data-reveal="fade">
          <Eyebrow>Websites for service businesses</Eyebrow>
        </div>

        <h1 id="hero-title" data-reveal="words" className="mt-5 font-heading text-hero text-balance">
          <span className="font-normal">You deserve a</span> real website{" "}
          <span className="font-normal">from</span>{" "}
          {/* data-letters: the words inside data-letters-text come up letter
              by letter, after the words before them. */}
          <span data-letters className="inline-block whitespace-nowrap">
            {/* pb + the matching negative mb: room for the tail of the "y", without moving the lines apart. */}
            <span
              data-letters-text
              // The logo's italic (font-accent). It is drawn smaller than the
              // heading font, so it is set a little larger to match.
              className="text-brand-gradient -mb-[0.25em] inline-block pr-[0.06em] pb-[0.25em] font-accent text-[1.16em] leading-none font-normal tracking-[-0.03em] italic"
            >
              day one
            </span>
          </span>
        </h1>

        <p data-reveal="rise" className="mx-auto mt-6 max-w-2xl text-lead text-fg-muted">
          We know what it&rsquo;s like to start on a tight budget. That shouldn&rsquo;t stop you from looking like the
          professional you are. Pick a design, add your own words and photos, and get online.
        </p>

        <div data-reveal="rise" className="mt-8 flex flex-wrap justify-center gap-3">
          <Button look="site" href="/templates">
            Browse templates
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          {/* Glides down to the three steps (HowItWorks.tsx). Miguelle,
              2026-12-24: that section is too important to be missed. */}
          <Button look="site" variant="secondary" href="#how-it-works">
            See how it works
            <ArrowDown aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>

      {/* Outside the narrow column of words, so the picture can use the
          page's full width. Nothing sits between the buttons and it. */}
      {/* "showcase-wash": the blue gradient behind the picture (app/globals.css). */}
      <div className="showcase-wash">
        <HeroShowcase items={showcase} />
      </div>

      {/* Three reasons in large type. */}
      <Reasons />
    </section>
  );
}
