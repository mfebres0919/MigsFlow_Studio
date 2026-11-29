import { createClient } from "@/lib/supabase/client";

/**
 * "Forget this device", from the browser. The database lets people remove
 * only their own entries. Forgetting doesn't sign it out: its next sign-in
 * just counts as new again (and sends the "New sign-in" email).
 */
export async function forgetDevice(id: string): Promise<void> {
  const { error, count } = await createClient().from("user_devices").delete({ count: "exact" }).eq("device_hash", id);
  if (error || count === 0) throw new Error("We couldn't remove it just now. Refresh the page and try again.");
}
