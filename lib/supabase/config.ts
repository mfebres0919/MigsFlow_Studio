// The two PUBLIC Supabase settings, read once from .env.local (see .env.example).
//
// Both are safe in the browser: the URL is the database's address, and the
// publishable key only lets a browser *ask*. What each person may actually
// read or change is decided by the database's own rules (Row Level Security),
// which check who is signed in. The SECRET key is never used here.

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Supabase is not set up on this computer: copy .env.example to .env.local, fill in the two values, then restart npm run dev.",
  );
}
