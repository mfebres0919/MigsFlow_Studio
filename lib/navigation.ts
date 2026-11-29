import {
  CreditCard,
  Globe,
  Images,
  LayoutDashboard,
  PanelsTopLeft,
  Rocket,
  Settings,
  type LucideIcon,
} from "lucide-react";

// The dashboard's menu, written once. The sidebar and the phone drawer both
// read this list, so adding a page here adds it to both.
export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Marks the link for the dashboard tour (components/dashboard/Tour.tsx). */
  tour?: string;
};

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/websites", label: "My websites", icon: PanelsTopLeft, tour: "websites" },
  { href: "/dashboard/media", label: "Media library", icon: Images, tour: "media" },
  { href: "/dashboard/domains", label: "Domains", icon: Globe },
  { href: "/dashboard/publishing", label: "Hosting & publishing", icon: Rocket, tour: "publishing" },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
];

/**
 * Account settings sits apart, at the bottom of the sidebar with the light /
 * dark switch and Sign out (Miguelle, 2026-11-29: "that's where it would be").
 */
export const accountItems: NavItem[] = [{ href: "/dashboard/settings", label: "Account settings", icon: Settings, tour: "account" }];
