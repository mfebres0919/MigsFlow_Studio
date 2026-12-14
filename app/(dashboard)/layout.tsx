import BackToTop from "@/components/ui/BackToTop";
import MobileNav from "@/components/dashboard/MobileNav";
import SidebarContent from "@/components/dashboard/SidebarContent";
import { site } from "@/lib/site";

// Layout for every DASHBOARD page: the sidebar on wide screens, a top bar
// with a menu button on phones, and the page itself where {children} is.
// Moving between dashboard pages swaps only {children}; the sidebar stays put
// and is not reloaded. (In the plain HTML version every page reloaded its own
// copy of the navigation.)
//
// "(dashboard)" is a route group: the parentheses keep it out of the address.
// The pages live in the "dashboard" folder inside it, so the addresses are
// /dashboard, /dashboard/websites, and so on.
//
// Redesign (Miguelle, 2026-12-14, after three dashboard examples): a soft
// canvas (.dash-canvas) with the sidebar as a floating rounded panel and
// white cards on top, so the dashboard matches the redesigned public pages
// without their louder decoration.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dash-canvas min-h-dvh lg:grid lg:grid-cols-[19rem_minmax(0,1fr)]">
      {/* Wide screens: the sidebar stays in view while the page scrolls. */}
      <aside className="sticky top-0 hidden h-dvh p-3 lg:block">
        <div className="h-full overflow-hidden rounded-[1.75rem] border border-line bg-panel shadow-[0_24px_60px_-36px_rgb(11_60_255/0.45)]">
          <SidebarContent />
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Phones and tablets: a slim top bar. The same sidebar content opens as a drawer. */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-panel/95 px-4 py-2 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2">
            <MobileNav>
              <SidebarContent />
            </MobileNav>
            <span className="font-display text-sm font-extrabold tracking-tight">{site.name}</span>
          </div>
        </header>

        <main id="main" className="flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      <BackToTop />
    </div>
  );
}
