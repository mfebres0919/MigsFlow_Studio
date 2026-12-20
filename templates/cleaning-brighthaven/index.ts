import type { TemplateDefinition } from "@/templates/types";
import { sampleContent, starterContent, stockImages } from "@/templates/cleaning-brighthaven/content";
import { schema } from "@/templates/cleaning-brighthaven/schema";

// The Bright Haven template: Miguelle's hand-written cleaning company website
// (Studio_Templates/cleaning/cleaning-brighthaven/, added 2026-12-16). Its
// design is the real HTML, CSS and JavaScript in
// public/site-templates/cleaning-brighthaven/, with Studio's markers added.
export const cleaningBrighthaven: TemplateDefinition = {
  id: "cleaning-brighthaven",
  kind: "html",
  entry: "/site-templates/cleaning-brighthaven/index.html",
  pageEntries: {
    privacy: "/site-templates/cleaning-brighthaven/privacy-policy/index.html",
    accessibility: "/site-templates/cleaning-brighthaven/accessibility/index.html",
  },
  schema,
  sampleContent,
  starterContent,
  stockImages,
  // The first photo of the slideshow at the top of the page.
  heroImage: "home/hero/slides/h1/image",
};
