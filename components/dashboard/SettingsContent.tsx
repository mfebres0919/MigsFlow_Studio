"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SettingsForm, { type SettingsField } from "@/components/dashboard/SettingsForm";
import TwoStepCard from "@/components/dashboard/TwoStepCard";
import type { Customer } from "@/lib/types";
import { validateEmail, validateName } from "@/lib/validation";

// The body of the Account settings page.

const personalFields: SettingsField[] = [
  { name: "name", label: "Your name", type: "text", autoComplete: "name", validate: validateName },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", validate: validateEmail },
];

const businessFields: SettingsField[] = [
  { name: "businessName", label: "Business name", type: "text", autoComplete: "organization", validate: validateName },
  { name: "businessPhone", label: "Business phone", type: "tel", autoComplete: "tel" },
];

export default function SettingsContent({ customer }: { customer: Customer }) {
  return (
    <div className="grid gap-6">
      <SettingsForm
        title="Personal information"
        description="Who MigsFlow Studio should contact about this account."
        fields={personalFields}
        initial={{ name: customer.name, email: customer.email }}
      />
      <SettingsForm
        title="Business information"
        description="Used on your invoices. Your website's own details are changed in the editor."
        fields={businessFields}
        initial={{ businessName: customer.businessName, businessPhone: customer.businessPhone }}
      />

      <Card title="Signing in and security">
        <p>
          You sign in with a code sent to <span className="font-medium break-all">{customer.email}</span>, or with
          Google. There is no password to remember, and MigsFlow never asks for one.
        </p>
        {/* Plain forms posted to the server (app/auth/signout/route.ts). */}
        <div className="mt-5 flex flex-wrap gap-3">
          <form action="/auth/signout" method="post">
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
          <form action="/auth/signout" method="post">
            <input type="hidden" name="scope" value="all" />
            <Button type="submit" variant="secondary">
              Sign out of all devices
            </Button>
          </form>
        </div>
        <p className="mt-3 text-sm text-fg-muted">
          Signed in on a computer that isn&apos;t yours, or think someone else got in? &ldquo;Sign out of all
          devices&rdquo; signs out every phone and computer, including this one.
        </p>
      </Card>

      <TwoStepCard />
    </div>
  );
}
