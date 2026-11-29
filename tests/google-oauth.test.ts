// Automatic checks for the Google sign-in building blocks and the
// "where to go after signing in" rule. Run with: npm test
//
// Each test() is one plain-English promise. If a future change breaks one,
// npm test names it.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  authorizeUrl,
  CALLBACK_PATH,
  fingerprint,
  newTrip,
  readTrip,
  sameState,
  writeTrip,
} from "../lib/auth/google-oauth.ts";
import { safeNext } from "../lib/auth/safe-next.ts";

test("every trip to Google gets fresh, unguessable one-time values", () => {
  const a = newTrip("/dashboard");
  const b = newTrip("/dashboard");
  assert.notEqual(a.state, b.state);
  assert.notEqual(a.verifier, b.verifier);
  assert.notEqual(a.nonce, b.nonce);
  assert.ok(a.state.length >= 43, "at least 32 random bytes");
});

test("Google's address asks only for name and email, and returns to Studio's own address", () => {
  const trip = newTrip("/dashboard");
  const url = new URL(authorizeUrl(trip, "client-123", "https://migsflow.studio"));
  assert.equal(url.origin + url.pathname, "https://accounts.google.com/o/oauth2/v2/auth");
  assert.equal(url.searchParams.get("scope"), "openid email profile");
  assert.equal(url.searchParams.get("redirect_uri"), "https://migsflow.studio" + CALLBACK_PATH);
  assert.equal(url.searchParams.get("client_id"), "client-123");
  assert.equal(url.searchParams.get("state"), trip.state);
});

test("the real verifier and nonce never go to Google, only their fingerprints", () => {
  const trip = newTrip("/dashboard");
  const text = authorizeUrl(trip, "client-123", "https://migsflow.studio");
  assert.ok(!text.includes(trip.verifier));
  assert.ok(!text.includes(trip.nonce));
  const url = new URL(text);
  assert.equal(url.searchParams.get("code_challenge"), fingerprint(trip.verifier, "base64url"));
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("nonce"), fingerprint(trip.nonce, "hex"));
});

test("the trip cookie reads back exactly, and a tampered or empty cookie is refused", () => {
  const trip = newTrip("/dashboard/settings");
  assert.deepEqual(readTrip(writeTrip(trip)), trip);
  assert.equal(readTrip(undefined), null);
  assert.equal(readTrip("not-a-real-cookie"), null);
  assert.equal(readTrip(Buffer.from(JSON.stringify({ state: "x" })).toString("base64url")), null);
});

test("the bot check's pass is carried through the trip, and an oversized one is dropped", () => {
  const withPass = newTrip("/dashboard", "pass-123");
  assert.equal(readTrip(writeTrip(withPass))?.captcha, "pass-123");
  assert.equal(newTrip("/dashboard", "x".repeat(5000)).captcha, undefined);
  assert.equal(newTrip("/dashboard", null).captcha, undefined);
});

test("a state from someone else's link is refused", () => {
  assert.equal(sameState("abc123", "abc123"), true);
  assert.equal(sameState("abc123", "abc124"), false);
  assert.equal(sameState("abc123", "abc"), false);
  assert.equal(sameState("abc123", null), false);
});

test("after signing in, people only ever land inside the dashboard (no open redirect)", () => {
  assert.equal(safeNext("/dashboard/settings"), "/dashboard/settings");
  assert.equal(safeNext(null), "/dashboard");
  assert.equal(safeNext("https://evil.example"), "/dashboard");
  assert.equal(safeNext("//evil.example"), "/dashboard");
  assert.equal(safeNext("/dashboard//evil.example"), "/dashboard");
  assert.equal(safeNext("/dashboard\\evil"), "/dashboard");
  assert.equal(safeNext("/login"), "/dashboard");
});
