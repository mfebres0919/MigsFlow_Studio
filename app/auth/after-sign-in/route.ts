import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/auth/safe-next";
import { noteSignIn } from "@/lib/server/sign-in-alert";
import { createClient } from "@/lib/supabase/server";

// "/auth/after-sign-in": the stop right after someone types a correct email
// code (SignInForm.tsx sends the browser here). It checks whether this is a
// new device and, if so, emails the account owner (Milestone 3.2), then sends
// them on: to the dashboard, or to /verify when two-step is on (proxy.ts).
// Google sign-ins do the same check in app/auth/google/callback/route.ts.
export async function GET(request: NextRequest) {
  const { origin, searchParams } = request.nextUrl;
  const supabase = await createClient();
  // Asks Supabase directly who this is, so a made-up cookie gets nowhere.
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.redirect(`${origin}/login`);

  const response = NextResponse.redirect(`${origin}${safeNext(searchParams.get("next"))}`);
  await noteSignIn({ request, response, supabase, user: data.user, method: "email" });
  return response;
}
