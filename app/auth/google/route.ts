import { NextResponse, type NextRequest } from "next/server";
import { authorizeUrl, newTrip, TRIP_COOKIE, TRIP_SECONDS, writeTrip } from "@/lib/auth/google-oauth";
import { safeNext } from "@/lib/auth/safe-next";
import { googleSettings } from "@/lib/server/google";

// "/auth/google": where "Continue with Google" goes first. Step 1 of the trip
// described in lib/auth/google-oauth.ts: make the one-time values, lock them
// in a cookie, and send the visitor to Google's sign-in page.
export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  const settings = googleSettings();
  if (!settings) {
    console.warn("[Google sign-in] stopped: GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is not set");
    return NextResponse.redirect(`${origin}/login?error=google`);
  }

  // "captcha" is the bot check's one-time pass from the Log in page, kept for the end of the trip.
  const trip = newTrip(safeNext(searchParams.get("next")), searchParams.get("captcha"));
  const response = NextResponse.redirect(authorizeUrl(trip, settings.clientId, origin));
  response.cookies.set(TRIP_COOKIE, writeTrip(trip), {
    httpOnly: true, // the page's JavaScript can't read it, only the server
    secure: origin.startsWith("https://"), // sent over HTTPS only (except on your own computer)
    sameSite: "lax", // still sent when Google sends the visitor back
    path: "/auth/google", // only ever sent to these two addresses
    maxAge: TRIP_SECONDS,
  });
  return response;
}
