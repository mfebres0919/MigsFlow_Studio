"use client";

import Link from "next/link";
import { Building2, Compass, Globe, KeyRound, Mail, MonitorSmartphone, ShieldCheck, UserRound } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SettingsForm, { type SettingsField } from "@/components/dashboard/SettingsForm";
import DevicesCard from "@/components/dashboard/DevicesCard";
import TwoStepCard from "@/components/dashboard/TwoStepCard";
import type { Device } from "@/lib/data/devices";
import type { Customer } from "@/lib/types";
import { saveProfile } from "@/lib/data/profile";
import { initials } from "@/lib/format";
import { validateName } from "@/lib/validation";

// The body of the Account settings page.
//
// Redesign (Miguelle, 2026-12-14: "just a bunch of text in cards"): a profile
// banner on top, then the cards in two labeled groups, "Your details" and
// "Security", each card with a blue icon tile. Everything shown is the
// customer's own data; nothing is made up.

const personalFields: SettingsField[] = [
  { name: "name", label: "Your name", type: "text", autoComplete: "name", validate: validateName },
  {
    name: "email",
    label: "Email address",
    type: "email",
    autoComplete: "email",
    readOnly: true,
    hint: "The address you sign in with. Changing it isn't available yet.",
  },
];

const businessFields: SettingsField[] = [
  { name: "businessName", label: "Business name", type: "text", autoComplete: "organization", validate: validateName },
  { name: "businessPhone", label: "Business phone", type: "tel", autoComplete: "tel" },
];

export default function SettingsContent({ customer, devices }: { customer: Customer; devices: Device[] }) {
  return (
    <div className="grid gap-10">
      <ProfileBanner customer={customer} deviceCount={devices.length} />

      <section aria-labelledby="details-group" className="grid gap-5">
        <GroupHeading id="details-group" title="Your details" text="Who we contact, and what goes on your invoices." />
        {/* Side by side from 1024px, stacked on phones. */}
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <SettingsForm
            icon={UserRound}
            title="Personal information"
            description="Who MigsFlow Studio should contact about this account."
            fields={personalFields}
            initial={{ name: customer.name, email: customer.email }}
            onSave={(values) => saveProfile({ name: values.name })}
          />
          <SettingsForm
            icon={Building2}
            title="Business information"
            description="Used on your invoices. Your website's own details are changed in the editor."
            fields={businessFields}
            initial={{ businessName: customer.businessName, businessPhone: customer.businessPhone }}
            onSave={(values) => saveProfile({ businessName: values.businessName, businessPhone: values.businessPhone })}
          />
        </div>
      </section>

      <section aria-labelledby="security-group" className="grid gap-5">
        <GroupHeading id="security-group" title="Security" text="How you sign in, and the devices that have." />
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card icon={KeyRound} title="Signing in" description="No password to remember. MigsFlow never asks for one.">
            {/* The two ways in, as small tiles instead of a sentence. */}
            <ul role="list" className="grid gap-3">
              <li className="flex items-start gap-3 rounded-2xl border border-line p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent dark:bg-accent dark:text-white">
                  <Mail aria-hidden="true" className="size-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">Email code</span>
                  <span className="block text-sm break-all text-fg-muted">Sent to {customer.email}</span>
                </span>
              </li>
              <li className="flex items-start gap-3 rounded-2xl border border-line p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent dark:bg-accent dark:text-white">
                  <Globe aria-hidden="true" className="size-4.5" />
                </span>
                <span>
                  <span className="block font-semibold">Google</span>
                  <span className="block text-sm text-fg-muted">With your Google account</span>
                </span>
              </li>
            </ul>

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

            {/* The tour, as its own small row. */}
            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-raised p-4">
              <Compass aria-hidden="true" className="size-5 shrink-0 text-signal" />
              <p className="min-w-40 flex-1 text-sm">New here, or want a reminder of where things are?</p>
              <Link
                href="/dashboard?tour=1"
                className="inline-flex min-h-9 items-center rounded-full border border-line-strong px-4 text-sm font-semibold transition-colors hover:border-accent"
              >
                Take the dashboard tour
              </Link>
            </div>
          </Card>

          <TwoStepCard required={customer.isAdmin} />

          {/* Full width under the two columns: a list reads better wide. */}
          <div className="lg:col-span-2">
            <DevicesCard devices={devices} />
          </div>
        </div>
      </section>
    </div>
  );
}

/** A small heading over each group of cards. */
function GroupHeading({ id, title, text }: { id: string; title: string; text: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 border-b border-line pb-3">
      <h2 id={id} className="font-display text-xl font-extrabold tracking-tight">
        {title}
      </h2>
      <p className="text-sm text-fg-muted">{text}</p>
    </div>
  );
}

/** The blue banner at the top: who this account belongs to. */
function ProfileBanner({ customer, deviceCount }: { customer: Customer; deviceCount: number }) {
  const name = customer.name || "Your account";
  return (
    <section
      aria-label="Your account"
      className="blue-panel relative overflow-hidden rounded-panel p-5 text-white shadow-[0_24px_60px_-30px_rgb(11_60_255/0.7)] sm:p-7"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-10 size-52 rounded-full border-[20px] border-white/10"
      />
      <div className="relative flex flex-wrap items-center gap-5">
        <span
          aria-hidden="true"
          className="grid size-16 shrink-0 -rotate-3 place-items-center rounded-2xl bg-pop font-display text-xl font-extrabold text-pop-ink shadow-[0_12px_30px_-10px_rgb(24_201_255/0.8)] sm:size-20 sm:text-2xl"
        >
          {initials(name) || "?"}
        </span>
        {/* basis-56 keeps the name and email at least 14rem wide; the chips wrap below on phones. */}
        <div className="min-w-0 flex-1 basis-56">
          <p className="font-display text-xl font-extrabold tracking-tight sm:text-2xl">{name}</p>
          {customer.businessName && <p className="mt-0.5 font-semibold text-white/90">{customer.businessName}</p>}
          <p className="mt-0.5 text-sm wrap-anywhere text-white/90">{customer.email}</p>
        </div>
        <ul role="list" className="flex flex-wrap gap-2 text-sm font-semibold">
          {customer.isAdmin && (
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
              <ShieldCheck aria-hidden="true" className="size-4" />
              Admin account
            </li>
          )}
          <li className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
            <MonitorSmartphone aria-hidden="true" className="size-4" />
            {deviceCount} signed-in {deviceCount === 1 ? "device" : "devices"}
          </li>
        </ul>
      </div>
    </section>
  );
}
