import type { Metadata } from "next";
import BillingContent from "@/components/dashboard/BillingContent";
import DemoLabel from "@/components/ui/DemoLabel";
import PageHeader from "@/components/ui/PageHeader";
import { stripeTestMode } from "@/lib/server/stripe";

// "/dashboard/billing": purchases, hosting, payments and receipts.
export const metadata: Metadata = { title: "Billing" };

export default function BillingPage() {
  return (
    <>
      <PageHeader
        title="Billing"
        description="Your purchases, payments and receipts."
        // Project rule: anything not real is labeled. Gone once the live key is in.
        actions={stripeTestMode() ? <DemoLabel>Test mode: test payments only</DemoLabel> : undefined}
      />
      <BillingContent />
    </>
  );
}
