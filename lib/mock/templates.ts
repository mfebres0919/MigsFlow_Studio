import type { Template } from "@/lib/types";

// The templates on sale, with their prices. This is the ONE place prices
// live; no page or component has a price written into it. In Phase 4 this
// list comes from the database and Stripe.
//
// Prices are whole cents (45000 = $450.00). Templates start at $450
// (Miguelle, 2026-11-27; it was $300–$500 before). Since 2026-12-14 every
// template is $450 while Stripe payments are tested (Miguelle: "We can just
// do $450"); a monthly plan instead of the flat price is being considered. The five basic templates added
// 2026-11-23 are Claude's placeholders (Miguelle: "make them as basic as possible").
// Those and Fresh Start are "unlisted" since 2026-12-24 (Miguelle: show only
// Bright Haven and Clearline for now). Delete the "unlisted" line to bring one back.

/** Optional hosting through MigsFlow, per month (Miguelle: $25/mo on 2026-11-22, $50/mo from 2026-12-14). */
export const hostingMonthlyCents = 5000;

export const templates: Template[] = [
  {
    // Miguelle's first hand-written template (2026-12-16).
    id: "cleaning-brighthaven",
    name: "Bright Haven",
    industry: "cleaning",
    summary: "A polished one-page site with service tabs, before-and-after sliders and a quote form.",
    description:
      "Built for home and office cleaners. A photo slideshow at the top, a tab for each service, before-and-after photos visitors can drag to compare, and a contact form that turns into a quote request when a service is picked. Light and dark mode included.",
    features: [
      "Up to 8 services, each with its own tab and photo",
      "Before-and-after photo sliders",
      "Contact form with a quote request per service",
      "Service area map",
      "Privacy Policy and Accessibility pages",
      "Your three brand colors, in light and dark mode",
    ],
    priceCents: 45000,
  },
  {
    // Miguelle's second hand-written template (2026-12-20).
    id: "cleaning-clearline",
    name: "Clearline",
    industry: "cleaning",
    summary: "A bright, modern one-page site with service cards, a photo gallery and a quote form.",
    description:
      "Built for office and home cleaners. A friendly hero with a cut-out photo, a card for each service, a photo gallery visitors can open larger, and a contact form that turns into a quote request when a service is picked. One brand color, in a clean light design.",
    features: [
      "Up to 8 services, each with a photo, icon and its own choice in the form",
      "Photo gallery with a larger photo view",
      "Contact form with a quote request per service",
      "Opening hours, call, text and email buttons",
      "Privacy Policy and Accessibility pages",
      "Your brand color, with a warning if text would be hard to read",
    ],
    priceCents: 45000,
  },
  {
    id: "cleaning-fresh",
    unlisted: true,
    name: "Fresh Start",
    industry: "cleaning",
    summary: "A light, friendly one-page site with before-and-after photos and reviews.",
    description:
      "Built for home and office cleaners. A welcoming home page, a services page with prices, and a contact page with a quote form, in a clean style that suits the work.",
    features: [
      "Home, Services and Contact pages",
      "Before-and-after photo pairs",
      "Customer reviews",
      "Services with price notes",
      "Quote request form",
      "Twelve font pairs to choose from",
    ],
    priceCents: 45000,
  },
  {
    id: "cleaning-slate",
    unlisted: true,
    name: "Clean Slate",
    industry: "cleaning",
    summary: "A simple one-page site with a big photo across the top.",
    description:
      "A plain, dependable one-page site for cleaning companies: a full-width photo with your main message, your services, a short about section and a contact form.",
    features: ["One page: top section, services, About and Contact", "Contact form and tap-to-call phone number", "Your brand color and twelve font pairs", "Looks right on phones"],
    priceCents: 45000,
  },
  {
    id: "moving-easy",
    unlisted: true,
    name: "Easy Move",
    industry: "moving",
    summary: "A simple one-page site with your message beside a photo.",
    description:
      "A straightforward one-page site for movers: your message and a photo side by side, your services, a short about section and a quote form.",
    features: ["One page: top section, services, About and Contact", "Contact form and tap-to-call phone number", "Your brand color and twelve font pairs", "Looks right on phones"],
    priceCents: 45000,
  },
  {
    id: "moving-haul",
    unlisted: true,
    name: "Steady Haul",
    industry: "moving",
    summary: "A simple one-page site with a big photo across the top.",
    description:
      "A bold but simple one-page site for moving and hauling companies: a full-width photo with your main message, your services, an about section and a contact form.",
    features: ["One page: top section, services, About and Contact", "Contact form and tap-to-call phone number", "Your brand color and twelve font pairs", "Looks right on phones"],
    priceCents: 45000,
  },
  {
    id: "nonprofit-door",
    unlisted: true,
    name: "Open Door",
    industry: "nonprofit",
    summary: "A simple one-page site with your mission beside a photo.",
    description:
      "A warm one-page site for community organizations: your mission and a photo side by side, your programs, an about section and a contact form for volunteers and donors.",
    features: ["One page: top section, programs, About and Contact", "Contact form and tap-to-call phone number", "Your brand color and twelve font pairs", "Looks right on phones"],
    priceCents: 45000,
  },
  {
    id: "nonprofit-ground",
    unlisted: true,
    name: "Common Ground",
    industry: "nonprofit",
    summary: "A simple one-page site with a big photo across the top.",
    description:
      "A one-page site for nonprofits: a full-width photo with your mission, your programs, why your work matters, and a way to get in touch.",
    features: ["One page: top section, programs, About and Contact", "Contact form and tap-to-call phone number", "Your brand color and twelve font pairs", "Looks right on phones"],
    priceCents: 45000,
  },
];
