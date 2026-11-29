import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { safeNext } from "@/lib/auth/safe-next";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";

// proxy.ts runs on the server BEFORE every matching page is drawn (Next.js
// used to call this file "middleware"). It does two jobs:
//
// 1. Keeps the sign-in fresh. A sign-in is a short-lived pass (about an hour)
//    plus a one-time "refresh" pass. When the short one runs out, Supabase
//    swaps it for a new one here, and the new cookies go back to the browser.
// 2. Keeps people out of pages that aren't theirs to see: someone who isn't
//    signed in is sent from the dashboard to Log in; someone who uses an
//    authenticator app but hasn't typed its code yet is sent to /verify
//    (two-step verification, Milestone 3.2); and someone fully signed in is
//    sent from Log in and Create account to the dashboard.
//
// In a plain HTML site there was no step like this: every page was a file
// anyone could open. This is a doorman in front of the pages.
//
// Note: this check is for comfort, not the real lock. The real lock is the
// database's Row Level Security (Milestone 3.3), which refuses another
// person's data even if a page were opened somehow.

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // Hand the refreshed cookies both to the page being drawn and to the browser.
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        // Tells any cache in between not to keep a copy of this personal response.
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });

  // getClaims() checks the sign-in pass's signature, so a made-up cookie
  // doesn't count. (Don't put any other code between createServerClient and this line.)
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  // Then ask Supabase itself, live: "is this sign-in still valid, and does
  // this person use two-step verification?" A live answer means:
  //   - "Sign out of all devices" takes effect on every device at its next page.
  //   - Whether a second step is owed comes from Supabase, not from anything
  //     stored in the visitor's browser (which a visitor could edit).
  let signedIn = false;
  let owesSecondStep = false;
  let adminWithoutApp = false;
  if (claims) {
    const { data: userData, error } = await supabase.auth.getUser();
    if (!error && userData.user) {
      signedIn = true;
      // "aal2" means "signed in with two steps". Someone with an authenticator
      // app set up, whose sign-in is still only one step, owes the second.
      const usesApp = userData.user.factors?.some((factor) => factor.status === "verified") ?? false;
      owesSecondStep = usesApp && claims.aal !== "aal2";
      // The admin must use two-step (Milestone 3.3). app_metadata can only be
      // set in Supabase itself, never by the person.
      adminWithoutApp = userData.user.app_metadata?.role === "admin" && !usesApp;
    }
  }

  const { pathname, search } = request.nextUrl;
  const go = (path: string, query = "") => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = query;
    return withCookies(NextResponse.redirect(url), response);
  };
  // Where the visitor was heading (kept through the detours below).
  const heading = pathname.startsWith("/dashboard") ? pathname + search : safeNext(request.nextUrl.searchParams.get("next"));
  const nextQuery = `?next=${encodeURIComponent(heading)}`;

  // Not signed in: the dashboard and the second-step page send them to Log in.
  if (!signedIn) {
    if (pathname.startsWith("/dashboard") || pathname === "/verify") return go("/login", nextQuery);
    return response;
  }

  // Signed in with one step but owes the authenticator code: only /verify.
  if (owesSecondStep) {
    return pathname === "/verify" ? response : go("/verify", nextQuery);
  }

  // The admin without two-step: only Account settings, to set it up. (The
  // database shows them nothing anyway until it's on.)
  if (adminWithoutApp && pathname.startsWith("/dashboard") && pathname !== "/dashboard/settings") {
    return go("/dashboard/settings");
  }

  // Fully signed in: Log in, Create account and /verify have nothing to do.
  if (pathname === "/login" || pathname === "/signup" || pathname === "/verify") return go(heading);

  return response;
}

/** A redirect must carry any refreshed sign-in cookies too, or the visitor is signed out by accident. */
function withCookies(redirect: NextResponse, from: NextResponse) {
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  // Only the pages that care about who is signed in. Everything else (the
  // public pages, pictures, the template files) skips this step and stays fast.
  matcher: ["/dashboard/:path*", "/login", "/signup", "/verify"],
};
