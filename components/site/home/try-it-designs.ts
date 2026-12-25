import type { SiteContent } from "@/templates/types";

// The designs visitors can try in "How it works" (TryIt.tsx), and the colors
// offered for each. Both are real Studio templates. The colors were chosen to
// stay readable with that template's own text.

export type TryColor = {
  name: string;
  /** The swatch's class, written out in full so Tailwind finds it. */
  swatch: string;
  /** The template's own color fields (its "brand" settings). */
  brand: Record<string, string>;
};

export type TryDesign = {
  /** The template's id in Studio (templates/registry.ts). */
  id: string;
  name: string;
  /** What the template calls the business in its sample wording. */
  sampleName: string;
  /** Its own headline, shown as the example in the headline box. */
  sampleHeadline: string;
  picture: string;
  /** The top of its page on a phone (520 x 1125). */
  phonePicture: string;
  /** The template's page. */
  page: string;
  /** True when the check mark on a swatch should be dark. */
  darkText: boolean;
  colors: TryColor[];
  /** Fetched only when the section comes near, so it doesn't slow the page down. */
  content: () => Promise<SiteContent>;
};

export const designs: TryDesign[] = [
  {
    id: "cleaning-clearline",
    name: "Clearline",
    sampleName: "Clearline",
    sampleHeadline: "Spotless spaces, without lifting a finger.",
    picture: "/images/templates/cleaning-clearline/card.webp",
    phonePicture: "/images/home/phone-clearline.webp",
    page: "/site-templates/cleaning-clearline/index.html",
    darkText: true,
    colors: [
      { name: "Green", swatch: "bg-[#09d202]", brand: { accent: "#09d202" } },
      { name: "Blue", swatch: "bg-[#38bdf8]", brand: { accent: "#38bdf8" } },
      { name: "Orange", swatch: "bg-[#ff9a3d]", brand: { accent: "#ff9a3d" } },
      { name: "Pink", swatch: "bg-[#ff7eb0]", brand: { accent: "#ff7eb0" } },
      { name: "Purple", swatch: "bg-[#b794ff]", brand: { accent: "#b794ff" } },
    ],
    content: async () => (await import("@/templates/cleaning-clearline/content")).sampleContent,
  },
  {
    id: "cleaning-brighthaven",
    name: "Bright Haven",
    sampleName: "Bright Haven",
    sampleHeadline: "Professional Cleaning You Can Count On",
    picture: "/images/templates/cleaning-brighthaven/card.webp",
    phonePicture: "/images/home/phone-brighthaven.webp",
    page: "/site-templates/cleaning-brighthaven/index.html",
    darkText: false,
    colors: [
      { name: "Blue", swatch: "bg-[#1d5fd1]", brand: { primary: "#1d5fd1", accent: "#3aa0ff", navy: "#0b2a6f" } },
      { name: "Green", swatch: "bg-[#0b7a75]", brand: { primary: "#0b7a75", accent: "#4fd8c4", navy: "#063b3a" } },
      { name: "Orange", swatch: "bg-[#b45309]", brand: { primary: "#b45309", accent: "#fbbf24", navy: "#4a2204" } },
      { name: "Pink", swatch: "bg-[#b0195b]", brand: { primary: "#b0195b", accent: "#ff9ac6", navy: "#4a0a26" } },
      { name: "Purple", swatch: "bg-[#6d28d9]", brand: { primary: "#6d28d9", accent: "#c4b5fd", navy: "#2e1065" } },
    ],
    content: async () => (await import("@/templates/cleaning-brighthaven/content")).sampleContent,
  },
];
