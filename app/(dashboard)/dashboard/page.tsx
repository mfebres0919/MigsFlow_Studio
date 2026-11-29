import { Suspense } from "react";
import type { Metadata } from "next";
import OverviewContent from "@/components/dashboard/OverviewContent";
import Tour from "@/components/dashboard/Tour";
import PageHeader from "@/components/ui/PageHeader";
import { getCurrentCustomer } from "@/lib/data/customer";
import { firstName } from "@/lib/format";

// "/dashboard": the Overview page.
//
// Like every page, it is split in two:
// - this file runs on the server: it sets the page title and draws the heading;
// - OverviewContent ("use client") runs in the browser and loads the data.
export const metadata: Metadata = { title: "Overview" };

const description = "Here is where your websites stand and what to do next.";

export default function OverviewPage() {
  return (
    <>
      {/* The greeting needs the signed-in person's name, so it fills in a moment later. */}
      <Suspense fallback={<PageHeader title="Welcome back" description={description} />}>
        <Greeting />
      </Suspense>
      <OverviewContent />
    </>
  );
}

async function Greeting() {
  const customer = await getCurrentCustomer();
  return (
    <>
      <PageHeader title={`Welcome back, ${firstName(customer.name)}`} description={description} />
      {/* The dashboard tour: opens by itself until it's been finished or skipped once (Milestone 3.5). */}
      <Tour firstTime={!customer.tourDone} />
    </>
  );
}
