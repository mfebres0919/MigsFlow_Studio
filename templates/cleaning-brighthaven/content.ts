import type { ImageValue, ListItem, SiteContent } from "../types.ts";
// Relative, with "type: json", so npm test (plain Node) can load this file too.
import sample from "./sample-content.json" with { type: "json" };

// The Bright Haven template's content.
//
// SAMPLE CONTENT is Bright Haven Cleaning, a made-up business (its phone
// number is a reserved fictional one). It is kept in sample-content.json,
// generated from the template's own HTML pages by
// tools/sample-content-from-html.py, so the two always agree word for word.
// The photos are AI-generated (ChatGPT, Miguelle 2026-12-15).
export const sampleContent = sample as unknown as SiteContent;

const images = "/site-templates/cleaning-brighthaven/images";

/** The pictures that come with this template, offered in the editor's photo fields. */
export const stockImages: ImageValue[] = [
  "hero/hero-1",
  "hero/hero-2",
  "hero/hero-3",
  "hero/hero-4",
  "services/services-general-areas",
  "services/services-bathrooms",
  "services/services-kitchen",
  "services/services-office",
  "about/about-cleaner",
  "gallery/gallery-kitchen-before",
  "gallery/gallery-kitchen-after",
  "gallery/gallery-bathroom-before",
  "gallery/gallery-bathroom-after",
  "gallery/gallery-living-room-before",
  "gallery/gallery-living-room-after",
].map((name) => ({ src: `${images}/${name}.jpg`, alt: "" }));

// STARTER CONTENT: what a new customer's website begins with. The sample's
// made-up facts are swapped for obvious placeholders, so nobody publishes
// Bright Haven's phone number, review or promises by accident. The fields
// marked publishCheck in schema.ts are compared against this.
function buildStarterContent(): SiteContent {
  const text = JSON.stringify(sample)
    .replaceAll("a Bright Haven cleaning", "cleaning") // photo descriptions
    .replaceAll("Smiling Bright Haven cleaner", "Smiling cleaner")
    .replaceAll("Bright Haven Cleaning", "Your Business Name")
    .replaceAll("Bright Haven", "Your Business")
    .replaceAll("Houston, TX", "Your City, ST")
    .replaceAll("Houston", "Your City");
  const starter = JSON.parse(text) as SiteContent;
  const { site, pages } = starter;
  const home = pages.home;

  site.contact = {
    phone: "(000) 000-0000",
    email: "you@example.com",
    hours: "Your opening hours",
    area: "Your City, ST & surrounding areas",
  };
  home.topBar = { facebook: "", instagram: "", tiktok: "" };
  home.hero.trust = (home.hero.trust as ListItem[]).map((point, index) => ({ ...point, text: `Trust point ${index + 1}` }));
  home.review = {
    ...home.review,
    quote: "Replace this with a real review from one of your customers.",
    name: "Customer name",
    initials1: "AB",
    initials2: "CD",
  };

  return starter;
}

export const starterContent: SiteContent = buildStarterContent();
