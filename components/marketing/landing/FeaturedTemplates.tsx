import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "@/components/marketing/landing/SectionHeading";
import TemplateGrid from "@/components/marketing/TemplateGrid";
import type { Template } from "@/lib/types";

// The templates section: one template from each industry, the same cards as
// the shop, and a link to all of them.
//
// Redesign (Miguelle, 2026-12-14): a solid brand-blue panel set in from the
// screen edges, with a tilted cyan sticker, so this section stands apart
// from the light one above and the dark one below. Wording: plain, and
// about one-page websites (Studio sells landing pages first).

type FeaturedTemplatesProps = {
  /** The templates to show (the page picks one per industry). */
  featured: Template[];
  /** How many templates there are in total, for the "See all" link. */
  total: number;
};

export default function FeaturedTemplates({ featured, total }: FeaturedTemplatesProps) {
  return (
    <div className="px-3 sm:px-4">
      <section
        aria-labelledby="featured-title"
        className="blue-panel relative isolate mx-auto max-w-7xl overflow-clip rounded-4xl px-4 py-16 sm:px-10 sm:py-20 lg:px-14"
      >
        {/* A tilted sticker in the corner. Decoration: the heading says the same. */}
        <span
          aria-hidden="true"
          className="absolute top-8 right-8 hidden rotate-6 rounded-full bg-brand-gradient px-5 py-2.5 font-display text-sm font-extrabold text-white shadow-xl lg:block"
        >
          One page. Everything you need.
        </span>

        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            id="featured-title"
            eyebrow="Templates"
            title="One-page websites, ready to make yours"
            text="Each template is a single page with what a small business needs: what you offer, a little about you, and how to reach you. Swap in your own words, photos and colors."
            align="left"
            tone="blue"
          />
          <Link
            href="/templates"
            className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold text-[#0b1020] transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            See all {total} templates
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:rotate-45 motion-reduce:transition-none"
            />
          </Link>
        </div>

        <div className="mt-12">
          <TemplateGrid
            templates={featured}
            emptyTitle="No templates yet"
            emptyText="Templates will appear here as they are finished."
            boxed
          />
        </div>
      </section>
    </div>
  );
}
