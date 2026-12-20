import type { ActivityItem, Deployment, DomainStatus, Purchase, Website, WebsiteStatus } from "@/lib/types";
import type { SiteContent } from "@/templates/types";

// Turning database rows into the app's own shapes (Phase 3, Milestone 3.3).
//
// The database names things the database way ("owner_id", "brand_color"),
// and the app the JavaScript way ("brandColor"). These small functions
// translate, in one place, so the rest of the app never sees a database
// name. (The tables are in supabase/migrations/0001_studio_tables.sql.)
//
// No Supabase or React here, so it can be tested on its own (tests/rows.test.ts).

export type WebsiteRow = {
  id: string;
  template_id: string;
  name: string;
  is_practice: boolean;
  /** Added in 0006; missing until that migration is run. */
  hidden?: boolean;
  status: string;
  has_unpublished_changes: boolean;
  address: string;
  custom_domain: string | null;
  domain_status: string;
  brand_color: string;
  draft: unknown;
  published: unknown;
  updated_at: string;
  published_at: string | null;
};

export type ActivityRow = { id: string; kind: string; message: string; website_id: string | null; at: string };
export type DeploymentRow = { id: string; website_id: string; at: string; status: string };
export type PurchaseRow = {
  id: string;
  template_id: string;
  website_id: string | null;
  amount_cents: number;
  purchased_at: string;
  invoice_number: string;
};

const domainStatuses: DomainStatus[] = ["none", "pending", "connected"];

export function websiteFromRow(row: WebsiteRow): Website {
  return {
    id: row.id,
    name: row.name,
    templateId: row.template_id,
    isPractice: row.is_practice,
    hidden: row.hidden === true,
    status: (row.status === "published" ? "published" : "draft") satisfies WebsiteStatus,
    hasUnpublishedChanges: row.has_unpublished_changes,
    address: row.address,
    customDomain: row.custom_domain,
    domainStatus: domainStatuses.includes(row.domain_status as DomainStatus) ? (row.domain_status as DomainStatus) : "none",
    brandColor: row.brand_color,
    draft: row.draft as SiteContent,
    published: (row.published ?? null) as SiteContent | null,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
  };
}

export function activityFromRow(row: ActivityRow): ActivityItem {
  return {
    id: row.id,
    kind: row.kind as ActivityItem["kind"],
    message: row.message,
    websiteId: row.website_id,
    at: row.at,
  };
}

export function deploymentFromRow(row: DeploymentRow): Deployment {
  return { id: row.id, websiteId: row.website_id, at: row.at, status: row.status === "failed" ? "failed" : "success" };
}

export function purchaseFromRow(row: PurchaseRow): Purchase {
  return {
    id: row.id,
    templateId: row.template_id,
    websiteId: row.website_id,
    amountCents: row.amount_cents,
    purchasedAt: row.purchased_at,
    invoiceNumber: row.invoice_number,
  };
}
