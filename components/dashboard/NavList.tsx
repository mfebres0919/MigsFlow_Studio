import Link from "next/link";
import { navItems, type NavItem } from "@/lib/navigation";

// The list of dashboard links. It is told the current address and marks the
// matching link as "you are here".

type NavListProps = {
  /** The current address, e.g. "/dashboard/billing". null = not known yet. */
  pathname: string | null;
  /** Which links (the main menu by default; the sidebar's bottom group passes accountItems). */
  items?: NavItem[];
};

function isCurrent(href: string, pathname: string | null): boolean {
  if (!pathname) return false;
  // Overview must match exactly, or it would light up on every dashboard page.
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavList({ pathname, items = navItems }: NavListProps) {
  return (
    // role="list" keeps VoiceOver announcing this as a list after Tailwind removes the bullets.
    <ul role="list" className="grid gap-1">
      {items.map(({ href, label, icon: Icon, tour }) => {
        const current = isCurrent(href, pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              // aria-current tells screen readers which page is open.
              aria-current={current ? "page" : undefined}
              data-tour={tour}
              // Redesign (2026-12-14): pills; the page you're on is the site's cyan pill.
              className={`relative flex min-h-11 items-center gap-3 rounded-full px-4 font-medium transition-colors ${
                current
                  ? "bg-accent font-semibold text-white shadow-[0_10px_28px_-14px_rgb(11_60_255/0.8)]"
                  : "text-fg-muted hover:bg-raised hover:text-fg"
              }`}
            >
              <Icon aria-hidden="true" className="size-5 shrink-0" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
