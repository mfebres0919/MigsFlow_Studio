import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// "/auth/signout": every Sign out button is a plain HTML form that posts here
// (<form action="/auth/signout" method="post">), the same way a form worked
// on a plain HTML site.
//
// Why a plain form and not a Server Action: after signing out, the browser
// loads the Log in page completely fresh. Next.js otherwise keeps pages you
// visited earlier in memory, so signing out showed the Log in form exactly as
// it was left ("Checking…", Miguelle 2026-11-29). A fresh load also wipes
// anything the dashboard left in the tab's memory: a good habit after signing out.
//
// The form sends scope=all for "Sign out of all devices" (Milestone 3.2).
export async function POST(request: NextRequest) {
  const { origin } = request.nextUrl;
  // Only Studio's own pages may sign someone out: a form on another website
  // posting here is refused.
  const from = request.headers.get("origin");
  if (from && from !== origin) return new NextResponse("Forbidden", { status: 403 });

  const everywhere = (await request.formData()).get("scope") === "all";
  const supabase = await createClient();
  // "local": this device only. "global": Supabase cancels every sign-in this
  // account has; each other device finds out at its next dashboard page,
  // because proxy.ts asks Supabase "is this sign-in still valid?" every time.
  await supabase.auth.signOut({ scope: everywhere ? "global" : "local" });

  // 303 = "go and load this page" (as a normal visit, not a repeat of the form).
  return NextResponse.redirect(`${origin}/login?signedOut=${everywhere ? "all" : "1"}`, 303);
}
