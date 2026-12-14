import type { Metadata } from "next";
import { LayoutTemplate } from "lucide-react";
import WebsitesContent from "@/components/dashboard/WebsitesContent";
import Button from "@/components/ui/Button";
import PageHeader from "@/components/ui/PageHeader";

// "/dashboard/websites": every website the customer owns.
export const metadata: Metadata = { title: "My websites" };

export default function WebsitesPage() {
  return (
    <>
      <PageHeader
        title="My websites"
        description="Every website you own. Edit one, preview it, or check whether it is live."
        actions={
          // Miguelle, 2026-12-14: buy another template without leaving the dashboard.
          <Button href="/templates">
            <LayoutTemplate aria-hidden="true" className="size-5" />
            Browse templates
          </Button>
        }
      />
      <WebsitesContent />
    </>
  );
}
