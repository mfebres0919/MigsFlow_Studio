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
  rememberDevice,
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
    path: "/auth", // only sent to the sign-in steps, nowhere else
    maxAge: DEVICE_SECONDS,
  });

  const deviceHash = fingerprint(tag, "base64url");
  // Kept with the account in Supabase (user_metadata), until Milestone 3.3
  // gives Studio its own database tables.
  const list = (user.user_metadata as Record<string, unknown> | undefined)?.known_devices;
  if (isKnownDevice(list, deviceHash)) return;

  const remember = async () => {
    const { error } = await supabase.auth.updateUser({ data: { known_devices: rememberDevice(list, deviceHash) } });
    if (error) console.warn(`[sign-in alert] couldn't remember this device: ${error.status ?? ""} ${error.code ?? ""}`);
  };

  // A brand-new account's first sign-in is the person creating it: no email.
  const firstEver = !Array.isArray(list) || list.length === 0;
  if (firstEver || !user.email) return remember();

  const place = readPlace(request.headers.get("x-nf-geo"));
  const ip = request.headers.get("x-nf-client-connection-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
  const email = alertEmail({
    email: user.email,
    when: formatWhen(new Date(), place.timeZone),
    device: describeDevice(request.headers.get("user-agent")),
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
