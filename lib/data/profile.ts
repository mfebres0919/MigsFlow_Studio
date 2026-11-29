import { createClient } from "@/lib/supabase/client";

// Saving Account settings to the person's profile (Milestone 3.3), from the
// browser. The database lets a browser change only these three columns of
// its own profile row, and nothing else (see the migration).

export type ProfileChanges = Partial<{ name: string; businessName: string; businessPhone: string }>;

export async function saveProfile(changes: ProfileChanges): Promise<void> {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("You're signed out. Sign in again to save.");

  const update: Record<string, string> = {};
  if (changes.name !== undefined) update.full_name = changes.name.trim().slice(0, 200);
  if (changes.businessName !== undefined) update.business_name = changes.businessName.trim().slice(0, 200);
  if (changes.businessPhone !== undefined) update.business_phone = changes.businessPhone.trim().slice(0, 40);

  const { error, count } = await supabase.from("profiles").update(update, { count: "exact" }).eq("id", data.user.id);
  if (error || count === 0) throw new Error("We couldn't save this just now. Refresh the page and try again.");
}

/** The dashboard tour was finished or skipped: don't show it again (Milestone 3.5). */
export async function saveTourDone(): Promise<void> {
  const supabase = createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.from("profiles").update({ tour_done_at: new Date().toISOString() }).eq("id", data.user.id);
}
