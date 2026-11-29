import { cookies } from "next/headers";
import { fingerprint } from "@/lib/auth/google-oauth";
import { DEVICE_COOKIE } from "@/lib/auth/sign-in-alert";
import { createClient } from "@/lib/supabase/server";

// The doorway for "Signed-in devices" in Account settings (2026-11-29), on
// the server. The list is the same one the "New sign-in" email uses
// (user_devices): each browser that has signed in, with a short description
// and a rough place. The database only ever returns your own.

export type Device = {
  /** The browser's fingerprint (never the tag itself). Used to forget it. */
  id: string;
  /** "Chrome on Mac". Empty for browsers listed before descriptions were kept. */
  label: string;
  /** "Houston, Texas, United States", or empty when unknown. */
  place: string;
  firstSeen: string;
  lastSeen: string;
  /** True for the browser that's looking at the page right now. */
  current: boolean;
};

export async function getDevices(): Promise<Device[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_devices")
    .select("device_hash, label, place, first_seen, last_seen")
    .order("last_seen", { ascending: false });
  if (error) return [];

  // Which one is this browser? Its tag is in a locked cookie only the server can read.
  const tag = (await cookies()).get(DEVICE_COOKIE)?.value;
  const mine = tag ? fingerprint(tag, "base64url") : null;

  return data.map((row) => ({
    id: row.device_hash as string,
    label: (row.label as string) ?? "",
    place: (row.place as string) ?? "",
    firstSeen: row.first_seen as string,
    lastSeen: row.last_seen as string,
    current: row.device_hash === mine,
  }));
}
