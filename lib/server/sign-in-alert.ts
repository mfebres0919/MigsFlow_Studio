import "server-only"; // stops the build if a browser-side file ever imports this one

import { randomBytes } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { fingerprint } from "@/lib/auth/google-oauth";
import {
  alertEmail,
  DEVICE_COOKIE,
  DEVICE_SECONDS,
  describeDevice,
  formatWhen,
  isKnownDevice,
  readPlace,
} from "@/lib/auth/sign-in-alert";
import { sendEmail } from "@/lib/server/email";

// Runs right after someone signs in (first step: email code or Google),
// before two-step verification. So even a stranger who got into the email
// account but was stopped by two-step still triggers the email.
// The rules are explained in lib/auth/sign-in-alert.ts.

export async function noteSignIn({
  request,
  response,
  supabase,
  user,
  method,
}: {
  request: NextRequest;
  response: NextResponse;
  supabase: SupabaseClient;
  user: User;
  method: "email" | "google";
}) {
  // This browser's tag: the one it already has, or a new random one.
  const tag = request.cookies.get(DEVICE_COOKIE)?.value || randomBytes(32).toString("base64url");
  response.cookies.set(DEVICE_COOKIE, tag, {
    httpOnly: true, // the page's JavaScript can't read it
    secure: request.nextUrl.protocol === "https:",
    sameSite: "lax",
    // The whole site (since 2026-11-29, was "/auth"), so Account settings can
    // mark "This device" in the list of signed-in devices. Still httpOnly:
    // only Studio's server ever reads it.
    path: "/",
    maxAge: DEVICE_SECONDS,
  });
  // The older copy, limited to /auth, is no longer needed.
  if (request.cookies.get(DEVICE_COOKIE)) response.cookies.delete({ name: DEVICE_COOKIE, path: "/auth" });

  // What the list in Account settings shows for this device.
  const place = readPlace(request.headers.get("x-nf-geo"));
  const label = describeDevice(request.headers.get("user-agent"));
  const details = { label, place: place.label ?? "" };

  const deviceHash = fingerprint(tag, "base64url");
  // The account's known devices live in the user_devices table (Milestone
  // 3.3). Before that they were kept in user_metadata.known_devices; those
  // still count, so nobody gets a surprise email for a browser they used before.
  const { data: rows, error: readError } = await supabase.from("user_devices").select("device_hash");
  if (readError) {
    console.warn(`[sign-in alert] couldn't read the known devices: ${readError.code ?? ""} ${readError.message}`);
    return;
  }
  const oldList = (user.user_metadata as Record<string, unknown> | undefined)?.known_devices;
  const known = [...rows.map((row) => row.device_hash as string), ...(Array.isArray(oldList) ? oldList : [])];
  if (isKnownDevice(known, deviceHash)) {
    // Seen before: note when. An old-style entry is copied into the table.
    if (rows.some((row) => row.device_hash === deviceHash)) {
      await supabase
        .from("user_devices")
        .update({ last_seen: new Date().toISOString(), ...details })
        .eq("device_hash", deviceHash);
    } else {
      await supabase.from("user_devices").insert({ device_hash: deviceHash, ...details });
    }
    return;
  }

  const remember = async () => {
    const { error } = await supabase.from("user_devices").insert({ device_hash: deviceHash, ...details });
    if (error) console.warn(`[sign-in alert] couldn't remember this device: ${error.code ?? ""} ${error.message}`);
  };

  // A brand-new account's first sign-in is the person creating it: no email.
  const firstEver = known.length === 0;
  if (firstEver || !user.email) return remember();

  const ip = request.headers.get("x-nf-client-connection-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const email = alertEmail({
    email: user.email,
    when: formatWhen(new Date(), place.timeZone),
    device: label,
    place: place.label,
    ip,
    method,
    settingsUrl: `${request.nextUrl.origin}/dashboard/settings`,
  });
  // The device goes on the list only once the email has actually gone out.
  // If sending fails (Brevo down, an expired key), the next sign-in from this
  // device tries again, so the owner is never silently left uninformed.
  if (await sendEmail({ to: user.email, ...email })) {
    console.info("[sign-in alert] new-device email sent");
    await remember();
  }
}
