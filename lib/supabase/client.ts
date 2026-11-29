import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";

// Supabase in the BROWSER: used by the Log in and Create account forms to
// send the email code, check it, and start "Continue with Google".
//
// It keeps the sign-in in cookies (not localStorage), so the server can read
// the same sign-in when it draws the dashboard.
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseKey);
}
