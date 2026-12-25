import Image from "next/image";
import { ArrowRight } from "lucide-react";
import PictureShortcut from "@/components/site/home/PictureShortcut";
import { coming, ready, scratch } from "@/components/site/templates/designs";
import Button from "@/components/ui/Button";
import type { Template } from "@/lib/types";

// Every design on the Templates page (Miguelle, 2026-12-24: build the whole
// layout now, so it doesn't need rethinking when more designs are finished).
// - The finished ones are large, and their main button goes straight into the
//   template.
// - The ones on the way are small, two or four in a row, marked "Coming soon".
//   They have no buttons, because there is nothing to open yet.
// - Every picture shows the design's whole first screen: nothing cropped or
//   covered (Miguelle).
// What is shown comes from designs.ts.

const soon = <p className="absolute top-2.5 left-2.5 rounded-lg bg-white px-2.5 py-1 text-[0.8125rem] font-semibold text-[#0b1020] shadow-sm sm:top-4 sm:left-4">Coming soon</p>;

export default function DesignGrid({ templates }: { templates: Template[] }) {
  return (
    <section id="designs" aria-labelledby="designs-title" className="mx-auto max-w-page px-3 pt-16 sm:px-8 sm:pt-24">
      <h2 id="designs-title" data-reveal="words" className="px-2 text-center font-heading text-title text-balance">
        <span className="font-normal">Open one and</span> look around
      </h2>

      <ul role="list" className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-2">
        {ready.map(({ id, sample, tint }) => {
          const template = templates.find((entry) => entry.id === id);
          if (!template) return null;
          return (
            <li key={id} data-reveal="card">
              <article aria-labelledby={`design-${id}`} className={`group flex h-full flex-col rounded-2xl p-4 sm:p-6 lg:p-8 ${tint}`}>
                <PictureShortcut href={`/preview/template/${id}`} className="flex items-end gap-[3%] transition-[translate] duration-700 ease-out group-hover:-translate-y-1.5 motion-reduce:transition-none">
                  <Image
                    src={`/images/templates/${id}/hero-desktop.webp`}
                    alt=""
                    width={1600}
                    height={1000}
                    sizes="(min-width: 1280px) 430px, (min-width: 768px) 36vw, 72vw"
                    className="showcase-frame h-auto w-[79%] rounded-lg"
                  />
                  <Image
                    src={`/images/templates/${id}/hero-phone.webp`}
                    alt=""
                    width={520}
                    height={1127}
                    sizes="110px"
                    className="showcase-frame h-auto w-[18%] rounded-md"
                  />
                </PictureShortcut>
                <div className="mt-4 px-1 sm:mt-6">
                  <h3 id={`design-${id}`} className="font-heading text-title">
                    {template.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-fg-muted">{sample}</p>
                  <p className="mt-2 text-fg-muted">{template.summary}</p>
                </div>
                <div className="mt-5 flex flex-wrap gap-3 max-sm:grid md:mt-auto md:pt-6">
                  <Button look="site" href={`/preview/template/${id}`}>
                    Open the template
                    <span className="sr-only">: {template.name}</span>
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Button>
                  <Button look="site" variant="secondary" href={`/signup?next=${encodeURIComponent(`/dashboard/try/${id}`)}`}>
                    Try it free
                    <span className="sr-only">: {template.name}</span>
                  </Button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <ul role="list" aria-label="Designs on the way" className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:mt-6 sm:gap-6 lg:grid-cols-4">
        {coming.map((design) => (
          <li key={design.id} data-reveal="card">
            <div className={`relative flex aspect-[2/3] justify-center rounded-2xl px-4 pt-14 pb-5 sm:pt-18 sm:pb-7 ${design.tint}`}>
              <Image src={design.phone} alt="" width={520} height={1127} sizes="170px" className="showcase-frame h-full w-auto rounded-lg object-contain" />
              {soon}
            </div>
            <h3 className="mt-3 px-1 font-heading text-heading">{design.name}</h3>
            <p className="px-1 text-sm text-fg-muted">{design.sample}</p>
          </li>
        ))}
        {scratch.map((design) => (
          <li key={design.id} data-reveal="card">
            {/* [PLACEHOLDER]: sample wording until the two designs exist. */}
            <div className={`relative flex aspect-[2/3] flex-col justify-end overflow-hidden rounded-2xl p-4 sm:p-6 ${design.look}`}>
              {soon}
              <div aria-hidden="true">
                <div className="font-heading text-[1.375rem] leading-tight font-bold tracking-tight sm:text-3xl">Your title goes here</div>
                <div className="mt-2 text-sm sm:text-base">Information about your business goes here.</div>
              </div>
            </div>
            <h3 className="mt-3 px-1 font-heading text-heading">{design.name}</h3>
            <p className="px-1 text-sm text-fg-muted">{design.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
