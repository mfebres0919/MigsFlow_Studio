import Image from "next/image";
import { FlaskConical } from "lucide-react";
import { templateFanImage } from "@/lib/showcase";

// The Pricing page hero (Miguelle, 2026-12-14). After a pricing page she
// loved: a rounded brand-blue panel with see-through phones stacked on each
// side, stepping down toward the middle, and the plan cards overlapping its
// bottom edge (the plans section pulls itself up into it). The phones show
// real Studio templates, faded into the blue. Same headline style as the
// homepage: Orbitron 800 with one word on a tilted cyan pill.

type PricingHeroProps = {
  /** "$450": the lowest template price, from the data doorway. */
  lowest: string;
  /** "$15": hosting per month. */
  hosting: string;
};

// Each side: phones stacked back to front. Outer ones sit higher and are
// bigger; each one nearer the middle is lower, smaller and on top. From
// 1280px two per side fit beside the words; from 1400px, three.
const wide = "min-[1400px]:block";
const left = [
  { id: "moving-haul", place: "top-14 left-[1%] w-32 min-[1400px]:top-16 min-[1400px]:left-[2%] min-[1400px]:w-48", depth: "z-0 opacity-70" },
  { id: "cleaning-fresh", place: "top-40 left-[7%] w-28 min-[1400px]:top-44 min-[1400px]:left-[8.5%] min-[1400px]:w-44", depth: "z-10 opacity-85" },
  { id: "nonprofit-ground", place: `hidden ${wide} top-72 left-[15%] w-40`, depth: "z-20" },
];
const right = [
  { id: "nonprofit-door", place: "top-14 right-[1%] w-32 min-[1400px]:top-16 min-[1400px]:right-[2%] min-[1400px]:w-48", depth: "z-0 opacity-70" },
  { id: "moving-easy", place: "top-40 right-[7%] w-28 min-[1400px]:top-44 min-[1400px]:right-[8.5%] min-[1400px]:w-44", depth: "z-10 opacity-85" },
  { id: "cleaning-slate", place: `hidden ${wide} top-72 right-[15%] w-40`, depth: "z-20" },
];

function Phone({ id, place, depth }: { id: string; place: string; depth: string }) {
  return (
    <div
      className={`absolute aspect-[9/17] overflow-hidden rounded-[2rem] border border-white/30 bg-white/10 p-1.5 shadow-[0_30px_60px_-20px_rgb(2_10_60/0.6)] backdrop-blur-sm ${place} ${depth}`}
    >
      <div className="relative size-full overflow-hidden rounded-[1.6rem]">
        <Image
          src={templateFanImage(id)}
          alt=""
          fill
          sizes="200px"
          className="object-cover object-top opacity-35 mix-blend-luminosity"
        />
        {/* Tint the screenshot toward the brand blue so it reads as a ghost of a phone. */}
        <div className="absolute inset-0 bg-linear-to-b from-[#0b3cff]/35 to-[#0b3cff]/70" />
      </div>
      <span className="absolute top-3 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-white/50" />
    </div>
  );
}

export default function PricingHero({ lowest, hosting }: PricingHeroProps) {
  return (
    <div className="px-3 sm:px-4">
      <section
        aria-labelledby="pricing-title"
        className="pricing-hero relative isolate overflow-clip rounded-4xl pt-16 pb-36 text-center text-white sm:pt-20 sm:pb-44"
      >
        {/* The phones: decoration, only where there is room beside the words. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden xl:block">
          {left.map((phone) => (
            <Phone key={phone.id} {...phone} />
          ))}
          {right.map((phone) => (
            <Phone key={phone.id} {...phone} />
          ))}
        </div>
        {/* Narrower screens: two empty glass phones in the corners instead. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 xl:hidden">
          <span className="absolute -top-10 -left-12 h-44 w-28 -rotate-12 rounded-[2rem] border border-white/25 bg-white/10" />
          <span className="absolute -right-12 bottom-24 h-44 w-28 rotate-12 rounded-[2rem] border border-white/25 bg-white/10" />
        </div>

        <div className="mx-auto max-w-2xl px-5 motion-safe:animate-rise sm:px-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
            <span aria-hidden="true" className="size-2 rounded-full bg-pop" />
            Pricing
          </p>
          <h1
            id="pricing-title"
            className="mt-7 font-display text-[2.3rem] leading-[1.15] font-extrabold tracking-tight text-balance sm:text-6xl"
          >
            Pay once for your{" "}
            <span className="inline-block -rotate-2 rounded-full bg-white px-[0.35em] text-accent">website</span>
          </h1>
          <p className="mx-auto mt-7 max-w-xl text-lg text-white/90 sm:text-xl">
            No monthly fee for your website. Add hosting only if you want us to keep it online for you.
          </p>

          {/* The two plans in one line each (prices from the data doorway). */}
          <ul role="list" className="mx-auto mt-9 grid max-w-xl gap-3 sm:grid-cols-2">
            <li className="rounded-2xl border border-white/25 bg-white/10 px-5 py-3.5 text-left backdrop-blur-sm">
              <span className="block font-display text-sm font-extrabold tracking-wide">Studio Essential</span>
              <span className="mt-1 block text-white/85">
                From <strong className="text-xl font-bold text-white">{lowest}</strong>, one-time
              </span>
            </li>
            <li className="rounded-2xl border border-pop/60 bg-white/15 px-5 py-3.5 text-left backdrop-blur-sm">
              <span className="block font-display text-sm font-extrabold tracking-wide">Studio Plus</span>
              <span className="mt-1 block text-white/85">
                Adds hosting, <strong className="text-xl font-bold text-white">{hosting}/mo</strong>
              </span>
            </li>
          </ul>

          {/* The prototype label (project rule), drawn for the blue: the usual
              amber label is unreadable here in dark mode. */}
          <p className="mx-auto mt-7 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm font-medium">
            <FlaskConical aria-hidden="true" className="size-4 shrink-0 text-pop" />
            Prototype: prices are not final and nothing is for sale yet
          </p>
        </div>
      </section>
    </div>
  );
}
