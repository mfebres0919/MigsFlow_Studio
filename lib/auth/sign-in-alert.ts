// The building blocks of the "New sign-in to your account" email
// (Phase 3, Milestone 3.2; Miguelle asked for one like Cloudflare's).
//
// How Studio knows a device is new, in plain words:
//   - Each browser that signs in gets a random "this device" tag, kept in a
//     locked cookie (only Studio's server can read it).
//   - Studio keeps a short list of the tags each account has signed in from.
//     It stores only a fingerprint of each tag (fingerprint() in
//     google-oauth.ts), so the list is useless to anyone who sees it.
//   - A sign-in from a browser whose tag isn't on the account's list gets an
//     email. The very first sign-in of a new account doesn't: that's the
//     person creating it.
//
// This file has no secrets and no Next.js code, so it can be tested on its own
// (tests/sign-in-alert.test.ts). Sending the email is lib/server/email.ts.

/** The cookie holding this browser's random tag. Only sent to /auth/... addresses. */
export const DEVICE_COOKIE = "studio-device";
/** How long a browser keeps its tag: 400 days (the longest browsers allow). */
export const DEVICE_SECONDS = 400 * 24 * 60 * 60;
/** How many devices an account remembers. The oldest is forgotten first. */
export const MAX_DEVICES = 10;

/** Is this device fingerprint on the account's list? */
export function isKnownDevice(list: unknown, deviceHash: string): boolean {
  return Array.isArray(list) && list.includes(deviceHash);
}

/** The account's list with this device added (newest last, at most MAX_DEVICES). */
export function rememberDevice(list: unknown, deviceHash: string): string[] {
  const current = Array.isArray(list) ? list.filter((item): item is string => typeof item === "string") : [];
  return [...current.filter((item) => item !== deviceHash), deviceHash].slice(-MAX_DEVICES);
}

/** "Chrome on Mac", "Safari on iPhone" … from the browser's self-description (user agent). Rough on purpose. */
export function describeDevice(userAgent: string | null): string {
  const ua = userAgent ?? "";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\/|FxiOS/.test(ua)
        ? "Firefox"
        : /Chrome\/|CriOS/.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "A web browser";
  const system = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X|Macintosh/.test(ua)
            ? "Mac"
            : /CrOS/.test(ua)
              ? "Chromebook"
              : /Linux/.test(ua)
                ? "Linux"
                : null;
  return system ? `${browser} on ${system}` : browser;
}

export type Place = { label: string | null; timeZone: string | null };

/**
 * Netlify adds a rough location to every request, worked out from the
 * internet address (header "x-nf-geo"). It can be off by a city or more,
 * and is missing on your own computer.
 */
export function readPlace(header: string | null): Place {
  if (!header) return { label: null, timeZone: null };
  try {
    const text = /^\s*\{/.test(header) ? header : Buffer.from(header, "base64").toString("utf8");
    const geo = JSON.parse(text) as {
      city?: string;
      subdivision?: { name?: string };
      country?: { name?: string };
      timezone?: string;
    };
    const parts = [geo.city, geo.subdivision?.name, geo.country?.name].filter(
      (part): part is string => typeof part === "string" && part.length > 0,
    );
    return { label: parts.length ? parts.join(", ") : null, timeZone: typeof geo.timezone === "string" ? geo.timezone : null };
  } catch {
    return { label: null, timeZone: null };
  }
}

/** "Sunday, November 29, 2026 at 3:41 PM (America/Chicago)", or in UTC when the place's time zone is unknown. */
export function formatWhen(date: Date, timeZone: string | null): string {
  const options: Intl.DateTimeFormatOptions = { dateStyle: "full", timeStyle: "short" };
  try {
    if (timeZone) return `${new Intl.DateTimeFormat("en-US", { ...options, timeZone }).format(date)} (${timeZone})`;
  } catch {
    // An unknown time zone name: fall through to UTC.
  }
  return `${new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(date)} (UTC)`;
}

/** Makes text safe to put inside the email's HTML (a browser name can't sneak in a link). */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

export type AlertDetails = {
  email: string;
  when: string;
  device: string;
  place: string | null;
  ip: string | null;
  method: "email" | "google";
  /** Where "Secure your account" goes: Account Settings on the live site. */
  settingsUrl: string;
};

/** The email itself: subject, HTML version and plain-text version. */
export function alertEmail(details: AlertDetails) {
  const method = details.method === "google" ? "Google" : "an email code";
  const rows: [string, string][] = [
    ["When", details.when],
    ["Device", details.device],
    ["Approximate location", details.place ?? "Unknown"],
    ...(details.ip ? ([["Internet address (IP)", details.ip]] as [string, string][]) : []),
    ["Signed in with", details.method === "google" ? "Google" : "Email code"],
  ];
  const subject = "New sign-in to your MigsFlow Studio account";
  const intro = `Your MigsFlow Studio account (${details.email}) was just signed in to with ${method}, from a device or browser it hasn't used before.`;

  const text = [
    subject,
    "",
    intro,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    "If this was you, you don't need to do anything.",
    "",
    "Wasn't you? Secure your account now:",
    `1. Open Account settings (${details.settingsUrl}) and choose "Sign out of all devices".`,
    "2. Change the password of your email account (or Google account). Signing in to Studio goes through it, so whoever got in may have access to it.",
    "3. Turn on two-step verification in Account settings.",
    "",
    "The location comes from the internet address and can be off by a city or more.",
    "MigsFlow will never ask you for a sign-in code by phone, text or email.",
  ].join("\n");

  const font = "Poppins,'Segoe UI',Helvetica,Arial,sans-serif";
  const row = ([label, value]: [string, string]) =>
    `<tr><td style="padding:6px 12px 6px 0;font-size:14px;color:#4a5573;white-space:nowrap;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:6px 0;font-size:14px;color:#0b1020;font-weight:600;">${escapeHtml(value)}</td></tr>`;

  // Same look as the sign-in code emails (supabase/email-templates/): styles
  // on each element and tables for layout, because email programs ignore
  // stylesheets. No images, fonts or tracking.
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light"><title>MigsFlow Studio</title></head>
<body style="margin:0;padding:0;background-color:#f3f5fb;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(details.device)}${details.place ? `, ${escapeHtml(details.place)}` : ""}. Wasn't you? Secure your account.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f3f5fb;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background-color:#ffffff;border:1px solid #d5dcec;border-radius:20px;overflow:hidden;">
<tr><td bgcolor="#0b3cff" style="background-color:#0b3cff;background-image:linear-gradient(90deg,#0077c2 0%,#0b3cff 100%);padding:22px 32px;">
<span style="font-family:${font};font-size:18px;font-weight:600;letter-spacing:2px;color:#ffffff;">MIGSFLOW STUDIO</span>
</td></tr>
<tr><td style="padding:32px;font-family:${font};color:#0b1020;">
<h1 style="margin:0 0 12px;font-family:${font};font-size:24px;line-height:1.3;font-weight:600;color:#0b1020;">New sign-in to your account</h1>
<p style="margin:0 0 20px;font-size:16px;line-height:1.6;color:#4a5573;">${escapeHtml(intro)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f1f5ff;border:1px solid #d5dcec;border-radius:14px;">
<tr><td style="padding:14px 18px;font-family:${font};"><table role="presentation" cellpadding="0" cellspacing="0" border="0">${rows.map(row).join("")}</table></td></tr>
</table>
<p style="margin:20px 0 0;font-size:16px;line-height:1.6;color:#4a5573;">If this was you, you don't need to do anything.</p>
<h2 style="margin:24px 0 8px;font-family:${font};font-size:18px;line-height:1.3;font-weight:600;color:#0b1020;">Wasn't you? Secure your account now</h2>
<ol style="margin:0 0 20px;padding-left:20px;font-size:15px;line-height:1.6;color:#4a5573;">
<li style="margin-bottom:6px;">Open Account settings and choose <strong style="color:#0b1020;">Sign out of all devices</strong>.</li>
<li style="margin-bottom:6px;">Change the password of your email account (or Google account). Signing in to Studio goes through it, so whoever got in may have access to it.</li>
<li>Turn on <strong style="color:#0b1020;">two-step verification</strong> in Account settings.</li>
</ol>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#0b3cff" style="border-radius:999px;background-color:#0b3cff;">
<a href="${escapeHtml(details.settingsUrl)}" style="display:inline-block;padding:12px 24px;font-family:${font};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">Open Account settings</a>
</td></tr></table>
<p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#4a5573;">The location comes from the internet address and can be off by a city or more. MigsFlow will never ask you for a sign-in code by phone, text or email.</p>
</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid #d5dcec;font-family:${font};font-size:13px;line-height:1.6;color:#4a5573;">
Sent by MigsFlow Studio &middot; migsflow.studio
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  return { subject, html, text };
}
