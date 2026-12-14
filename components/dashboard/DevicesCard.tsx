"use client"; // "Forget" changes the list on the spot

import { useState } from "react";
import { Monitor, MonitorSmartphone, Smartphone, Tablet } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import type { Device } from "@/lib/data/devices";
import { forgetDevice } from "@/lib/data/forget-device";
import { formatDate, formatTimeAgo } from "@/lib/format";

// Account settings > Signed-in devices (Miguelle, 2026-11-29). Every browser
// that has signed in to this account, newest first, with "This device"
// marked. It's the same list the "New sign-in" email uses, so:
//   - "Forget" takes a device off the list; if it signs in again, you get
//     the email again. It does NOT sign it out.
//   - To sign devices out, there's "Sign out of all devices" above.

function iconFor(label: string) {
  if (/iPhone|Android/.test(label)) return Smartphone;
  if (/iPad/.test(label)) return Tablet;
  return Monitor;
}

export default function DevicesCard({ devices: initial }: { devices: Device[] }) {
  const [devices, setDevices] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  async function forget(device: Device) {
    setBusy(device.id);
    setProblem(null);
    try {
      await forgetDevice(device.id);
      setDevices((current) => current.filter((item) => item.id !== device.id));
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "We couldn't remove it just now.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card
      icon={MonitorSmartphone}
      title="Signed-in devices"
      description="The browsers and devices that have signed in to your account. Don't recognize one? Use “Sign out of all devices”, then turn on two-step verification."
    >
      {devices.length === 0 ? (
        <p className="text-fg-muted">Devices appear here the next time you sign in.</p>
      ) : (
        <ul role="list" className="-my-3 divide-y divide-line">
          {devices.map((device) => {
            const Icon = iconFor(device.label);
            return (
              <li key={device.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent dark:bg-raised dark:text-signal">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-40 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {device.label || "A browser from before this list kept names"}
                    {device.current && <Badge tone="success">This device</Badge>}
                  </p>
                  <p className="text-sm text-fg-muted">
                    {device.place ? `${device.place} · ` : ""}
                    Last sign-in {formatTimeAgo(device.lastSeen)} · First seen {formatDate(device.firstSeen)}
                  </p>
                </div>
                {/* Forgetting the device you're on would only make your next sign-in send you an email. */}
                {!device.current && (
                  <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => void forget(device)}>
                    {busy === device.id ? "Removing…" : "Forget"}
                    <span className="sr-only"> {device.label || "this browser"}</span>
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {problem && (
        <p role="alert" className="mt-4 text-sm font-medium text-danger">
          {problem}
        </p>
      )}
      <p className="mt-5 text-sm text-fg-muted">
        Locations are worked out from the internet address and can be off by a city or more. &ldquo;Forget&rdquo; removes
        a device from this list; it doesn&apos;t sign it out.
      </p>
    </Card>
  );
}
