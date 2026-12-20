"use client";

import { CreditCard, ExternalLink, LayoutTemplate, Receipt, Server } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import DataTable from "@/components/ui/DataTable";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import { useLoad } from "@/hooks/useLoad";
import { getPurchases } from "@/lib/data/billing";
import { getTemplates, getWebsites } from "@/lib/data/websites";
import { formatDate, formatMoney } from "@/lib/format";
import { hostingMonthlyCents } from "@/lib/mock/templates";

const loadBilling = () => Promise.all([getPurchases(), getWebsites(), getTemplates()]);

// The body of the Billing page: what was bought, hosting, and payments with
// their receipts. Since Phase 4 (2026-12-14) every purchase is a real Stripe
// payment (test payments while Stripe's test key is in use), and "View
// receipt" opens Stripe's own receipt for it.
export default function BillingContent() {
  const { state, reload } = useLoad(loadBilling);

  if (state.status === "loading") return <LoadingState label="Loading your billing details" />;
  if (state.status === "error") {
    return <ErrorState title="Your billing details could not be loaded" message={state.message} onRetry={reload} />;
  }

  const [purchases, websites, templates] = state.data;

  if (purchases.length === 0) {
    return <EmptyState icon={CreditCard} title="No purchases yet" description="Templates you buy, and their receipts, appear here." />;
  }

  const templateName = (id: string) => templates.find((template) => template.id === id)?.name ?? "Unknown template";
  const websiteName = (id: string | null) => websites.find((website) => website.id === id)?.name ?? "A deleted website";
  // reduce() adds the amounts up, starting from 0. Whole cents keep the sum exact.
  const total = purchases.reduce((sum, purchase) => sum + purchase.amountCents, 0);

  return (
    <div className="grid gap-6">
      <Card icon={LayoutTemplate} title="Your templates" description={`${purchases.length} bought, ${formatMoney(total)} in total.`}>
        <DataTable
          caption="Templates you have bought"
          rows={purchases}
          rowKey={(purchase) => purchase.id}
          columns={[
            { header: "Template", cell: (purchase) => templateName(purchase.templateId) },
            { header: "Used for", cell: (purchase) => websiteName(purchase.websiteId) },
            { header: "Bought", cell: (purchase) => formatDate(purchase.purchasedAt) },
            { header: "Price", cell: (purchase) => formatMoney(purchase.amountCents), alignRight: true },
          ]}
        />
      </Card>

      <Card icon={Server} title="Hosting plan">
        <p>You don&apos;t have a hosting plan. Each template is paid for once, and you keep it.</p>
        <p className="mt-2 text-fg-muted">
          Hosting with us ({formatMoney(hostingMonthlyCents)} a month) isn&apos;t available to buy yet. When it is, your
          plan and its renewal date will show here.
        </p>
      </Card>

      <Card icon={Receipt} title="Payments and receipts" description="Each receipt opens on Stripe, the payment service we use.">
        <DataTable
          caption="Payments and receipts"
          rows={purchases}
          rowKey={(purchase) => purchase.id}
          columns={[
            { header: "Date", cell: (purchase) => formatDate(purchase.purchasedAt) },
            { header: "Receipt no.", cell: (purchase) => <span className="font-mono">{purchase.invoiceNumber}</span> },
            { header: "For", cell: (purchase) => `${templateName(purchase.templateId)} template` },
            { header: "Status", cell: () => <Badge tone="success">Paid</Badge> },
            { header: "Amount", cell: (purchase) => formatMoney(purchase.amountCents), alignRight: true },
            {
              header: "Receipt",
              cell: (purchase) => (
                // A plain link, not next/link: the address answers with a
                // jump to Stripe, which must not be fetched ahead of a click.
                <a
                  href={`/dashboard/billing/receipt/${purchase.id}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-sm font-semibold whitespace-nowrap transition-colors hover:border-accent hover:bg-raised"
                >
                  View receipt
                  <span className="sr-only"> {purchase.invoiceNumber} (opens in a new tab)</span>
                  <ExternalLink aria-hidden="true" className="size-4" />
                </a>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
