import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

// The building blocks of "Continue with Google", done on Studio's own address
// (Miguelle, 2026-11-28: option 1). Google's screen then says
// "Sign in to migsflow.studio" instead of Supabase's address.
//
// The whole trip, in plain words:
//   1. /auth/google makes three random one-time values, keeps them in a
//      locked cookie, and sends the visitor to Google.
//   2. The visitor signs in on Google's own page. Studio never sees their
//      Google password.
//   3. Google sends them back to /auth/google/callback with a one-time code.
//   4. Studio's server swaps that code with Google for a signed note
//      ("ID token") saying who they are. This needs the Google secret, which
//      only the server has.
//   5. Studio hands the note to Supabase, which checks Google's signature on
//      it and signs the person in.
//
// The three one-time values, and what each one stops:
//   - state:    a fake "come back from Google" link made by someone else.
//   - verifier: a stolen one-time code being used by anyone else (PKCE).
//   - nonce:    an old note being replayed to sign in again.
//
// This file has no secrets and no Next.js code, so it can be tested on its own
// (tests/google-oauth.test.ts).

/** Where the visitor signs in with Google. */
export const GOOGLE_AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
/** Where Studio's server swaps the one-time code for the signed note. */
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
/** The address Google sends people back to (also listed in Google Cloud > Clients). */
export const CALLBACK_PATH = "/auth/google/callback";
/** The cookie that holds the three one-time values during the trip to Google. */
export const TRIP_COOKIE = "studio-google-trip";
/** How long someone has to finish signing in at Google: 10 minutes. */
export const TRIP_SECONDS = 600;

/**
 * The one-time values kept in the cookie, plus where to go afterwards and the
 * bot check's pass (handed to Supabase at the end; see Turnstile.tsx).
 */
export type Trip = { state: string; verifier: string; nonce: string; next: string; captcha?: string };

/** A long random value nobody can guess (32 random bytes, written as URL-safe text). */
function randomValue(): string {
  return randomBytes(32).toString("base64url");
}

/** SHA-256 "fingerprint" of a value: anyone can check it, but nobody can work backwards from it. */
export function fingerprint(value: string, encoding: "base64url" | "hex"): string {
  return createHash("sha256").update(value).digest(encoding);
}

/** Makes a fresh set of one-time values for one trip to Google. */
export function newTrip(next: string, captcha?: string | null): Trip {
  const trip: Trip = { state: randomValue(), verifier: randomValue(), nonce: randomValue(), next };
  // A Turnstile pass is a few hundred characters; anything far longer isn't one.
  if (captcha && captcha.length <= 4096) trip.captcha = captcha;
  return trip;
}

/** The address of Google's sign-in page for this trip. */
export function authorizeUrl(trip: Trip, clientId: string, origin: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: origin + CALLBACK_PATH,
    response_type: "code",
    // Name, email and "who is this": nothing else (the same three scopes as in Google Cloud).
    scope: "openid email profile",
    state: trip.state,
    // Google gets only fingerprints of the verifier and nonce; the real values never leave the server.
    code_challenge: fingerprint(trip.verifier, "base64url"),
    code_challenge_method: "S256",
    nonce: fingerprint(trip.nonce, "hex"),
    // Always let people choose which Google account to use.
    prompt: "select_account",
  });
  return `${GOOGLE_AUTHORIZE_URL}?${params}`;
}

/** Turns the trip into cookie text, and back. Anything unexpected in the cookie gives null. */
export function writeTrip(trip: Trip): string {
  return Buffer.from(JSON.stringify(trip)).toString("base64url");
}

export function readTrip(text: string | undefined): Trip | null {
  if (!text) return null;
  try {
    const value = JSON.parse(Buffer.from(text, "base64url").toString("utf8")) as Partial<Trip>;
    const fields = [value.state, value.verifier, value.nonce, value.next];
    if (!fields.every((field) => typeof field === "string" && field.length > 0)) return null;
    if (value.captcha !== undefined && typeof value.captcha !== "string") return null;
    return value as Trip;
  } catch {
    return null;
  }
}

/** Does the "state" Google sent back match the one Studio made? Compared in constant time. */
export function sameState(expected: string, received: string | null): boolean {
  if (!received) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
}
