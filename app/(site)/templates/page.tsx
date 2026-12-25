import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import Eyebrow from "@/components/site/Eyebrow";
import SiteShell from "@/components/site/SiteShell";
import DesignGrid from "@/components/site/templates/DesignGrid";
import HeroPhones from "@/components/site/templates/HeroPhones";
import Button from "@/components/ui/Button";
import { getTemplates } from "@/lib/data/templates";

// The Templates page ("/templates") in the new look (Miguelle, 2026-12-24).
// Being refined one section at a time, like the homepage.
//
// Phone first, nothing useful hidden at the bottom (Miguelle): the message and
// "Tell us what you do" are in the first paragraphs, and the designs come
// right after them. No prices for now.

export const metadata: Metadata = {
  title: "Website Templates",
  description: "Ready-made website designs that work for any business. Open one, look around, and make it yours with your own words, photos and colors.",
  alternates: { canonical: "/templates" },
};

export default async function TemplatesPage() {
  return (
    <SiteShell>
      <section aria-labelledby="page-title" className="relative mx-auto max-w-[96rem] px-5 pt-6 sm:px-8 sm:pt-12 lg:min-h-[41rem]">
        <div className="relative z-10 mx-auto max-w-4xl text-center lg:max-w-[40rem] lg:pt-6 xl:max-w-[44rem] xl:pt-10">
          <div data-reveal="fade">
            <Eyebrow>Templates</Eyebrow>
          </div>
          <h1 id="page-title" data-reveal="words" className="mt-3 font-heading text-hero text-balance sm:mt-5">
            <span className="font-normal">Every design works for</span> any{" "}
            {/* data-letters: comes up letter by letter, like "day one" on the homepage. */}
            <em data-letters className="inline-block whitespace-nowrap">
              <span
                data-letters-text
                className="text-brand-gradient -mb-[0.25em] inline-block pr-[0.06em] pb-[0.25em] font-accent text-[1.16em] leading-none font-normal tracking-[-0.03em]"
              >
                business
              </span>
            </em>
          </h1>
          <p data-reveal="rise" className="mx-auto mt-4 max-w-xl text-lead text-balance text-fg-muted sm:mt-6">
            Run a landscaping company but love the cleaning design? Take it. Changing the words, photos and colors is free.
          </p>
          <div data-reveal="rise" className="mt-6 flex flex-wrap justify-center gap-3 max-[26.5rem]:grid sm:mt-8">
            <Button look="site" href="#designs">
              See the designs
              <ArrowDown aria-hidden="true" className="size-4" />
            </Button>
            <Button look="site" variant="secondary" href="/signup">
              Sign up for free
            </Button>
          </div>
          <p data-reveal="rise" className="mt-4 text-fg-muted">
            More are on the way. Don&rsquo;t see your style yet?{" "}
            <Link href="/contact" className="font-semibold whitespace-nowrap text-accent underline underline-offset-4 hover:text-fg">
              Tell us what you do
            </Link>
          </p>
        </div>
        <HeroPhones />
      </section>

      <DesignGrid templates={await getTemplates()} />

      {/* What "make it yours" means, in one large sentence. Every word of it
          is a field both templates really have (templates/<id>/schema.ts). */}
      <section aria-labelledby="yours-title" className="mx-auto max-w-page px-5 pt-section text-center sm:px-8">
        <h2 id="yours-title" data-reveal="words" className="mx-auto max-w-5xl font-heading text-title text-balance">
          <span className="font-normal">Change the</span> words, <span className="font-normal">the</span> photos,{" "}
          <span className="font-normal">the</span> colors, <span className="font-normal">the</span> logo{" "}
          <span className="font-normal">and the</span> services. <span className="font-normal">No gallery photos yet?</span> Switch it off.
        </h2>
        <div data-reveal="rise" className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <p className="text-fg-muted">Outgrown a template?</p>
          <Button look="site" variant="secondary" href="/contact">
            Ask about a custom site
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
