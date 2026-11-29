import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";

// proxy.ts runs on the server BEFORE every matching page is drawn (Next.js
// used to call this file "middleware"). It does two jobs:
//
// 1. Keeps the sign-in fresh. A sign-in is a short-lived pass (about an hour)
//    plus a one-time "refresh" pass. When the short one runs out, Supabase
//    swaps it for a new one here, and the new cookies go back to the browser.
// 2. Keeps people out of pages that aren't theirs to see: someone who isn't
//    signed in is sent from the dashboard to Log in, and someone who is
//    signed in is sent from Log in and Create account to the dashboard.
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
  const signedIn = Boolean(data?.claims);
  const { pathname, search } = request.nextUrl;

  if (!signedIn && pathname.startsWith("/dashboard")) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    // Remember where they were going, so they land there after signing in.
    login.search = `?next=${encodeURIComponent(pathname + search)}`;
    return withCookies(NextResponse.redirect(login), response);
  }

  if (signedIn && (pathname === "/login" || pathname === "/signup")) {
    const dashboard = request.nextUrl.clone();
    dashboard.pathname = "/dashboard";
    dashboard.search = "";
    return withCookies(NextResponse.redirect(dashboard), response);
  }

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
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
