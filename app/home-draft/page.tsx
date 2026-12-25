import type { Metadata } from "next";
import { jakarta, logoItalic } from "@/app/fonts/jakarta";
import SmoothScroll from "@/components/marketing/SmoothScroll";
import ScrollMotion from "@/components/motion/ScrollMotion";
import About from "@/components/site/home/About";
import Faq from "@/components/site/home/Faq";
import Hero from "@/components/site/home/Hero";
import HowItWorks from "@/components/site/home/HowItWorks";
import Templates from "@/components/site/home/Templates";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import BackToTop from "@/components/ui/BackToTop";
import { getTemplates } from "@/lib/data/templates";

// The new homepage, being built one section at a time (Miguelle, 2026-12-24),
// at /home-draft. The real homepage ("/") is untouched until this one is
// finished and approved; then this replaces it and the address goes away.
// Not linked from anywhere, not in the sitemap, never listed by search engines.
//
// Built so far: the header, the hero, "How it works", the templates, Miguelle's note, the FAQ,
// and the closing call to action with the footer.

export const metadata: Metadata = {
  title: "New homepage (draft)",
  description: "Draft of the new MigsFlow Studio homepage, for review.",
};

export default async function HomeDraftPage() {
  const templates = await getTemplates();

  return (
    // jakarta.variable turns the heading font on; "page-white" is the new
    // look's colors: white, and light only (app/globals.css).
    <div className={`${jakarta.variable} ${logoItalic.variable} page-white flex min-h-dvh flex-col`}>
      {/* The new header (Miguelle, 2026-12-24): flat at the top of the page,
          a slim floating bar once scrolled. */}
      <SiteHeader />
      <main id="main" className="flex-1 overflow-x-clip pb-section">
        {/* White behind the hero's words; the gradient is only behind its picture (Hero.tsx). */}
        <Hero />
        <HowItWorks />
        <Templates templates={templates} />
        <About />
        <Faq />
        {/* Inside <main>, so screen readers find it within the page's regions. */}
        <BackToTop />
      </main>
      <SiteFooter />
      <SmoothScroll />
      <ScrollMotion />
    </div>
  );
}
