import type { Metadata } from "next";
import About from "@/components/site/home/About";
import Faq from "@/components/site/home/Faq";
import Hero from "@/components/site/home/Hero";
import HowItWorks from "@/components/site/home/HowItWorks";
import Templates from "@/components/site/home/Templates";
import SiteShell from "@/components/site/SiteShell";
import { getTemplates } from "@/lib/data/templates";

// The homepage ("/"), in the new look (Miguelle, 2026-12-24; it was built at
// /home-draft and replaced the older homepage the same day).
//
// "(site)" is a route group: the folder for rebuilt public pages. It never
// appears in the address. The ones still in the older look are in "(public)".

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description:
    "Ready-made one-page websites for small business owners. Pick a design, add your details with a live preview, and publish. No code needed.",
};

export default async function HomePage() {
  return (
    <SiteShell>
      {/* White behind the hero's words; the gradient is only behind its picture (Hero.tsx). */}
      <Hero />
      <HowItWorks />
      <Templates templates={await getTemplates()} />
      <About />
      <Faq />
    </SiteShell>
  );
}
