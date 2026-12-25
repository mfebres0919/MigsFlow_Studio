import type { Metadata } from "next";
import IndustryFilter from "@/components/marketing/IndustryFilter";
import { HeroWave } from "@/components/marketing/landing/Dividers";
import TemplateGrid from "@/components/marketing/TemplateGrid";
import TemplatesHero from "@/components/marketing/templates/TemplatesHero";
import { showTemplateCategories } from "@/lib/industries";
import { getTemplates } from "@/lib/data/templates";

// "/templates": the marketplace, showing every template.
//
// This page has no "use client": it runs on the server and is built once,
// ahead of time, as plain HTML. That makes it fast and readable by search
// engines, which matters for public pages in a way it did not for the dashboard.
export const metadata: Metadata = {
  title: "Website Templates",
  alternates: { canonical: "/templates" },
  description:
    "Professionally designed website templates for cleaning companies and other service businesses. Buy once, edit it yourself, no coding needed.",
};

export default async function TemplatesPage() {
  const templates = await getTemplates();

  return (
    <>
      {/* The hero (redesigned 2026-12-14): full width from the top of the
          page, under the floating header, then Miguelle's wave. */}
      <div className="-mt-21">
        <TemplatesHero templates={templates} />
        <HeroWave />
      </div>

      {/* scroll-mt-24 leaves room for the floating header when "Browse templates" jumps here. */}
      <section id="browse" aria-labelledby="browse-title" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.16em] text-signal uppercase">
              <span aria-hidden="true" className="size-2 rounded-full bg-signal" />
              Browse
            </p>
            <h2 id="browse-title" className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              All <span className="inline-block -rotate-2 rounded-full bg-brand-gradient px-[0.35em] text-white">templates</span>
            </h2>
          </div>
          {/* Category tabs: hidden until the categories are decided (lib/industries.ts). */}
          {showTemplateCategories && <IndustryFilter current={null} />}
        </div>

        <div className="mt-8">
          <TemplateGrid
            templates={templates}
            emptyTitle="No templates yet"
            emptyText="Templates will appear here as they are finished."
          />
        </div>
      </section>
    </>
  );
}
