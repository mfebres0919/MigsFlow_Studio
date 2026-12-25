import type { TemplateDefinition } from "@/templates/types";
import { sampleContent, starterContent, stockImages } from "@/templates/cleaning-clearline/content";
import { schema } from "@/templates/cleaning-clearline/schema";

// The Clearline template: Miguelle's second hand-written cleaning website
// (Studio_Templates/cleaning/cleaning-clearline/, added 2026-12-20). Its
// design is the real HTML, CSS and JavaScript in
// public/site-templates/cleaning-clearline/, with Studio's markers added by
// tools/mark-clearline.py. Light mode only, one brand color.
export const cleaningClearline: TemplateDefinition = {
  id: "cleaning-clearline",
  kind: "html",
  entry: "/site-templates/cleaning-clearline/index.html",
  pageEntries: {
    privacy: "/site-templates/cleaning-clearline/privacy-policy/index.html",
    accessibility: "/site-templates/cleaning-clearline/accessibility/index.html",
  },
  schema,
  sampleContent,
  starterContent,
  stockImages,
  // The cut-out cleaner photo in the hero.
  heroImage: "home/hero/image",
};
