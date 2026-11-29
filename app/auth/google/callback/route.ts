import { NextResponse, type NextRequest } from "next/server";
import { CALLBACK_PATH, GOOGLE_TOKEN_URL, readTrip, sameState, TRIP_COOKIE } from "@/lib/auth/google-oauth";
import { googleSettings } from "@/lib/server/google";
import { noteSignIn } from "@/lib/server/sign-in-alert";
import { createClient } from "@/lib/supabase/server";

// "/auth/google/callback": where Google sends the visitor back. Steps 3 to 5
// of the trip described in lib/auth/google-oauth.ts.
export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  // On failure, the visitor sees a plain "didn't finish" message, and the
  // server's log (the terminal running npm run dev, or Netlify's function log)
  // gets the reason. Only the step and the error text are written: never the
  // code, the note, the secret or the person's details.
  const failed = (reason: string) => {
    console.warn(`[Google sign-in] stopped: ${reason}`);
    const response = NextResponse.redirect(`${origin}/login?error=google`);
    response.cookies.delete({ name: TRIP_COOKIE, path: "/auth/google" });
    return response;
  };

  const settings = googleSettings();
  const trip = readTrip(request.cookies.get(TRIP_COOKIE)?.value);
  const code = searchParams.get("code");
  // No cookie, a state that doesn't match (a link made by someone else), no
  // code, or the visitor pressed "Cancel" at Google: stop here.
  if (!settings) return failed("GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is not set");
  if (!trip) return failed("the trip cookie is missing or unreadable");
  if (!code) return failed(`Google sent no code (${searchParams.get("error") ?? "no reason given"})`);
  if (!sameState(trip.state, searchParams.get("state"))) return failed("the state didn't match");

  // Swap the one-time code for the signed note. Server to Google directly:
  // the secret and the note never pass through the visitor's browser.
  const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: settings.clientId,
      client_secret: settings.clientSecret,
      redirect_uri: origin + CALLBACK_PATH,
      grant_type: "authorization_code",
      code_verifier: trip.verifier,
    }),
    cache: "no-store",
  });
  if (!tokenResponse.ok) {
    const body = (await tokenResponse.json().catch(() => ({}))) as { error?: string; error_description?: string };
    return failed(`Google refused the code swap: ${tokenResponse.status} ${body.error ?? ""} ${body.error_description ?? ""}`);
  }
  const { id_token: idToken } = (await tokenResponse.json()) as { id_token?: string };
  if (!idToken) return failed("Google's answer had no ID token");

  // Supabase checks Google's signature on the note, that it was made for
  // Studio's Client ID, the nonce, and the bot check's pass; then signs the
  // person in (or creates their account) and sets the sign-in cookies.
  const supabase = await createClient();
  const { data: signedIn, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: idToken,
    nonce: trip.nonce,
    options: { captchaToken: trip.captcha },
  });
  if (error) return failed(`Supabase refused: ${error.status ?? ""} ${error.code ?? ""} ${error.message}`);

  const response = NextResponse.redirect(`${origin}${trip.next}`);
  response.cookies.delete({ name: TRIP_COOKIE, path: "/auth/google" });
  // New device? Email the account owner (lib/server/sign-in-alert.ts).
  if (signedIn.user) await noteSignIn({ request, response, supabase, user: signedIn.user, method: "google" });
  return response;
}
