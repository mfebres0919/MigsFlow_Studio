"use client";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SettingsForm, { type SettingsField } from "@/components/dashboard/SettingsForm";
import { signOut } from "@/lib/auth/actions";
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
        {/* A real form: signOut() runs on the server (lib/auth/actions.ts). */}
        <form action={signOut} className="mt-5">
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
      </Card>
    </div>
  );
}
