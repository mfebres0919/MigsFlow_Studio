import type { ActivityItem } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { activityFromRow, type ActivityRow } from "@/lib/data/rows";

// "Recent activity", from the database (Milestone 3.3). Lines are added by
// noteActivity() in websites.ts; the database only ever returns your own.

/** The customer's most recent actions, newest first. */
export async function getRecentActivity(limit = 5): Promise<ActivityItem[]> {
  const { data, error } = await createClient()
    .from("activity")
    .select("id, kind, message, website_id, at")
    .order("at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("We couldn't load your recent activity just now.");
  return (data as ActivityRow[]).map(activityFromRow);
}
