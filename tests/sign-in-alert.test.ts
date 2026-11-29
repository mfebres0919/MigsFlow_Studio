// Automatic checks for the "New sign-in" email rules (lib/auth/sign-in-alert.ts). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alertEmail,
  describeDevice,
  escapeHtml,
  formatWhen,
  isKnownDevice,
  MAX_DEVICES,
  readPlace,
  rememberDevice,
} from "../lib/auth/sign-in-alert.ts";

test("a device on the account's list is known; anything else is new", () => {
  assert.equal(isKnownDevice(["a", "b"], "a"), true);
  assert.equal(isKnownDevice(["a", "b"], "c"), false);
  assert.equal(isKnownDevice(undefined, "a"), false);
  assert.equal(isKnownDevice("a", "a"), false);
});

test("the list keeps the newest devices, each once, up to the limit", () => {
  assert.deepEqual(rememberDevice(undefined, "a"), ["a"]);
  assert.deepEqual(rememberDevice(["a", "b"], "a"), ["b", "a"]);
  const full = Array.from({ length: MAX_DEVICES }, (_, i) => `d${i}`);
  const after = rememberDevice(full, "new");
  assert.equal(after.length, MAX_DEVICES);
  assert.equal(after.at(-1), "new");
  assert.equal(after.includes("d0"), false);
});

test("the browser is described in plain words", () => {
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const edge = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36 Edg/140.0";
  assert.equal(describeDevice(mac), "Chrome on Mac");
  assert.equal(describeDevice(iphone), "Safari on iPhone");
  assert.equal(describeDevice(edge), "Edge on Windows");
  assert.equal(describeDevice(null), "A web browser");
});

test("Netlify's rough location is read, and a missing or broken one gives nothing", () => {
  const geo = Buffer.from(
    JSON.stringify({ city: "Houston", subdivision: { name: "Texas" }, country: { name: "United States" }, timezone: "America/Chicago" }),
  ).toString("base64");
  assert.deepEqual(readPlace(geo), { label: "Houston, Texas, United States", timeZone: "America/Chicago" });
  assert.deepEqual(readPlace(null), { label: null, timeZone: null });
  assert.deepEqual(readPlace("not base64 json"), { label: null, timeZone: null });
});

test("the time is shown in the place's time zone, or UTC", () => {
  const date = new Date("2026-11-29T21:41:00Z");
  assert.match(formatWhen(date, "America/Chicago"), /3:41 PM \(America\/Chicago\)$/);
  assert.match(formatWhen(date, null), /9:41 PM \(UTC\)$/);
  assert.match(formatWhen(date, "Not/AZone"), /\(UTC\)$/);
});

test("the email says what happened and what to do, and can't be tricked into adding HTML", () => {
  const email = alertEmail({
    email: "owner@example.com",
    when: "Sunday",
    device: '<a href="https://evil.example">Click</a>',
    place: "Houston, Texas",
    ip: "203.0.113.7",
    method: "google",
    settingsUrl: "https://migsflow.studio/dashboard/settings",
  });
  assert.equal(email.subject, "New sign-in to your MigsFlow Studio account");
  assert.match(email.text, /Sign out of all devices/);
  assert.match(email.text, /203\.0\.113\.7/);
  assert.ok(!email.html.includes('<a href="https://evil.example">'));
  assert.ok(email.html.includes(escapeHtml('<a href="https://evil.example">Click</a>')));
  assert.ok(email.html.includes('href="https://migsflow.studio/dashboard/settings"'));
});
