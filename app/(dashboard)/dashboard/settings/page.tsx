import { Suspense } from "react";
import type { Metadata } from "next";
import SettingsContent from "@/components/dashboard/SettingsContent";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import { getCurrentCustomer } from "@/lib/data/customer";
import { getDevices } from "@/lib/data/devices";

// "/dashboard/settings": the customer's own details and how they sign in.
// The signed-in customer is read on the server and handed to the forms.
export const metadata: Metadata = { title: "Account settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Account settings" description="Your personal details, business details and how you sign in." />
      <Suspense fallback={<LoadingState label="Loading your account" />}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  const [customer, devices] = await Promise.all([getCurrentCustomer(), getDevices()]);
  return <SettingsContent customer={customer} devices={devices} />;
}
