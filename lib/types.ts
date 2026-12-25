// The "shapes" of the app's data. A type is a written promise about what an
// object contains. If code tries to read customer.phone and Customer has no
// "phone", the editor underlines it before the app ever runs. Plain
// JavaScript would only fail later, in the browser.
//
// The database tables (supabase/migrations/) follow these shapes; lib/data/rows.ts translates between them.

import type { SiteContent } from "@/templates/types";

export type Customer = {
  id: string;
  name: string;
  email: string;
  businessName: string;
  businessPhone: string;
  /** True for the admin account (set in Supabase, never by the person themselves). */
  isAdmin: boolean;
  /** True once they've finished or skipped the dashboard tour (Milestone 3.5). */
  tourDone: boolean;
};

// A "union" type: the value must be exactly one of these words. A typo such
// as "cleanning" is caught immediately.
export type Industry = "cleaning" | "nonprofit" | "moving";

/** A design a customer can buy. The design itself is built in Milestone 4. */
export type Template = {
  id: string;
  name: string;
  industry: Industry;
  /** One line for the template's card in the marketplace. */
  summary: string;
  /** A fuller paragraph for the template's own page. */
  description: string;
  /** What a buyer gets, as short points. */
  features: string[];
  /** Whole cents: 45000 = $450.00. */
  priceCents: number;
  /** True = left out of the shop, for now. It still works for anyone whose website uses it. */
  unlisted?: boolean;
};

/**
 * Where a customer's own domain stands.
 * "none" = not added; "pending" = added, waiting for their DNS records; "connected" = working.
 */
export type DomainStatus = "none" | "pending" | "connected";

/** "draft" = never been published. "published" = a version is live. */
export type WebsiteStatus = "draft" | "published";

/** One website a customer owns: a template plus their own content. */
export type Website = {
  id: string;
  name: string;
  templateId: string;
  /** The free practice website every new account gets (Milestone 3.3). */
  isPractice: boolean;
  /** Hidden from the My Websites list (not deleted, still live if published). */
  hidden: boolean;
  status: WebsiteStatus;
  /** True when the draft has edits that the live version does not. */
  hasUnpublishedChanges: boolean;
  /** The free address every site gets. The real domain is not decided yet. */
  address: string;
  /** The customer's own domain, or null if none is connected. */
  customDomain: string | null;
  domainStatus: DomainStatus;
  /** The site's main brand color, used to tint its thumbnail. */
  brandColor: string;
  /** The working copy the customer edits. Changing it never changes the live site. */
  draft: SiteContent;
  /** The copy visitors see: a snapshot of the draft taken at the last publish. null until then. */
  published: SiteContent | null;
  /** Dates are ISO text, e.g. "2026-11-22T15:04:00.000Z". */
  updatedAt: string;
  publishedAt: string | null;
};

export type ActivityKind = "edited" | "published" | "media" | "created" | "purchased";

/** One line in "Recent activity". */
export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  message: string;
  /** Which website it was about, when there is one. */
  websiteId: string | null;
  at: string;
};

/** A picture the customer uploaded. The picture data itself is stored separately (lib/data/media.ts). */
export type MediaItem = {
  id: string;
  /** The file's original name, e.g. "kitchen-after.jpg". */
  name: string;
  /** The kind of picture, e.g. "image/jpeg". */
  type: string;
  width: number;
  height: number;
  /** Size in bytes after shrinking. */
  size: number;
  createdAt: string;
};

/** One time a website was published. Together these are its deployment history. */
export type Deployment = {
  id: string;
  websiteId: string;
  at: string;
  status: "success" | "failed";
};

/** One template purchase. Also the source of the payment and invoice lists. */
export type Purchase = {
  id: string;
  templateId: string;
  /** The website that was created from this purchase (null if that website was deleted). */
  websiteId: string | null;
  /** Money is always whole cents (35000 = $350.00), never a decimal, so sums stay exact. */
  amountCents: number;
  purchasedAt: string;
  invoiceNumber: string;
};
