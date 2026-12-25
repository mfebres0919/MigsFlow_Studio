import { jakarta, logoItalic } from "@/app/fonts/jakarta";
import SmoothScroll from "@/components/marketing/SmoothScroll";
import ScrollMotion from "@/components/motion/ScrollMotion";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import BackToTop from "@/components/ui/BackToTop";

// What every rebuilt public page shares: the header, the ending and footer,
// smooth scrolling and the scroll animations.
//
// Each page wraps itself in this, instead of it being a layout.tsx: a layout
// stays in place when a visitor moves to another page, and then ScrollMotion
// would never look at the new page's pieces.
//
// jakarta.variable turns the heading font on; "page-white" is the new look's
// colors: white, and light only (app/globals.css).
export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${jakarta.variable} ${logoItalic.variable} page-white flex min-h-dvh flex-col`}>
      <SiteHeader />
      <main id="main" className="flex-1 overflow-x-clip pb-section">
        {children}
        {/* Inside <main>, so screen readers find it within the page's regions. */}
        <BackToTop />
      </main>
      <SiteFooter />
      <SmoothScroll />
      <ScrollMotion />
    </div>
  );
}
