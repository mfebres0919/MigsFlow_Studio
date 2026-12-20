import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { getIndustry, showTemplateCategories } from "@/lib/industries";
import type { Template } from "@/lib/types";
import { templateCardImage, templateFanImage } from "@/lib/showcase";

// One template in a grid (marketplace, industry pages, homepage).
//
// Redesign (Miguelle, 2026-12-14: the old cards were "lackluster", after a
// portfolio's services cards she liked): a rounded card with the name and
// price on top, then a tinted picture well holding the template's pages as a
// stack (two blank sheets behind the real screenshot), its phone view in
// front, and a round arrow button set into the bottom corner. Pointing at a
// card turns it brand blue with white words (like the homepage's "What you
// get" cards) and the arrow goes cyan. The whole card is one link.

type TemplateCardProps = {
  template: Template;
  /** True for the first card on a page: its image is loaded straight away, not lazily. */
  first?: boolean;
  /** On a colored background (the homepage's blue panel): no blue hover, a deeper shadow. */
  boxed?: boolean;
};

export default function TemplateCard({ template, first = false, boxed = false }: TemplateCardProps) {
  const industry = showTemplateCategories ? getIndustry(template.industry) : undefined;
  const lit = !boxed;

  return (
    <article
      className={`group relative flex h-full flex-col rounded-4xl border border-line bg-panel p-4 transition-[background-color,border-color,box-shadow,translate] duration-300 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5 dark:bg-raised ${
        boxed
          ? "shadow-2xl shadow-black/25"
          : "shadow-[0_20px_50px_-30px_rgb(11_60_255/0.35)] hover:border-transparent hover:bg-accent hover:shadow-[0_28px_60px_-20px_rgb(11_60_255/0.7)] dark:hover:bg-accent"
      }`}
    >
      {/* Name, industry and price. */}
      <div className="flex items-start justify-between gap-3 px-1">
        <div className="min-w-0">
          <h3 className={`font-display text-xl font-extrabold tracking-tight ${lit ? "transition-colors group-hover:text-white" : ""}`}>
            {/* The link's "after" layer covers the whole card, so anywhere on
                the card can be clicked while the link text stays just the name. */}
            <Link href={`/templates/${template.id}`} className="after:absolute after:inset-0 after:z-20 after:content-['']">
              {template.name}
            </Link>
          </h3>
          {industry && (
            <p className={`mt-1 text-sm font-medium text-fg-muted ${lit ? "transition-colors group-hover:text-white/85" : ""}`}>
              {industry.label}
            </p>
          )}
        </div>
        <p className="shrink-0 rounded-full bg-brand-gradient px-3.5 py-1 font-display text-base font-extrabold text-white shadow-md">
          <span className="sr-only">Price: </span>
          {formatPrice(template.priceCents)}
        </p>
      </div>

      {/* The picture well: a stack of pages, the phone view in front. */}
      <div aria-hidden="true" className="relative mt-4 aspect-[4/3.1] overflow-hidden rounded-3xl bg-band">
        <div className="absolute inset-x-[16%] top-[5%] h-full rounded-2xl bg-panel/50 shadow-sm dark:bg-white/5" />
        <div className="absolute inset-x-[10%] top-[9%] h-full rounded-2xl bg-panel/80 shadow-md dark:bg-white/10" />
        <div className="absolute inset-x-[4%] top-[13%] h-full overflow-hidden rounded-2xl bg-panel shadow-xl ring-1 ring-black/5">
          <div className="relative aspect-16/10">
            <Image
              src={templateCardImage(template.id)}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              preload={first}
              className="object-cover object-top"
            />
          </div>
        </div>
        <div className="absolute bottom-[-18%] left-[7%] w-[27%] -rotate-6 rounded-[1.1rem] border-[3px] border-[#0b1020] bg-[#0b1020] shadow-xl transition-transform duration-300 group-hover:-translate-y-2 group-hover:-rotate-3 motion-reduce:transition-none">
          <div className="relative aspect-480/664 overflow-hidden rounded-[0.9rem]">
            <Image src={templateFanImage(template.id)} alt="" fill sizes="120px" className="object-cover object-top" />
          </div>
        </div>
        {/* The arrow, set into the corner with a ring the card's color. */}
        <span
          className={`absolute right-0 bottom-0 grid size-16 place-items-center rounded-tl-[1.75rem] bg-panel dark:bg-raised ${
            lit ? "transition-colors duration-300 group-hover:bg-accent dark:group-hover:bg-accent" : ""
          }`}
        >
          <span className="grid size-12 place-items-center rounded-full bg-pop-ink text-white transition-[background-color,color,rotate] duration-300 group-hover:rotate-45 group-hover:bg-linear-to-r group-hover:from-[#0077c2] group-hover:to-accent group-hover:text-white motion-reduce:transition-none dark:bg-accent">
            <ArrowUpRight className="size-5" />
          </span>
        </span>
      </div>

      <p className={`mt-4 flex-1 px-1 text-fg-muted ${lit ? "transition-colors group-hover:text-white/90" : ""}`}>{template.summary}</p>
      <p className={`mt-2 px-1 text-sm font-medium text-fg-muted ${lit ? "transition-colors group-hover:text-white/80" : ""}`}>
        One-time purchase
      </p>
    </article>
  );
}
