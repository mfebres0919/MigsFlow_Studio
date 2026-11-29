import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/config";

// Supabase on the SERVER: used by Server Components, Server Actions and
// Route Handlers to ask "who is signed in?" and, from Milestone 3.3, to read
// and save that person's data.
//
// A new one is made for every request, because each request carries a
// different visitor's cookies.
export async function createClient() {
  // "Only work this out when someone actually visits." Supabase checks the
  // clock to see whether a sign-in has expired, and Next.js refuses to build
  // anything that depends on the clock ahead of time (or while prefetching a
  // link), because the answer would be out of date. (Fix for the "Date.now()"
  // message Miguelle saw on 2026-11-28.)
  await connection();
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // A Server Component may not change cookies. That's fine: proxy.ts
          // refreshes the sign-in cookies on every request before the page draws.
        }
      },
    },
  });
}
