"use server"; // every function in this file runs on the server, even when a button in the browser calls it

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Server Actions: functions the browser can call like a form's "action",
// but that run on the server. (In a plain HTML site this was a <form
// action="/logout" method="post"> sent to a server script.)

/** Signs the person out on this device, then shows the Log in page. */
export async function signOut() {
  const supabase = await createClient();
  // "local": this device only. Their other devices stay signed in.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?signedOut=1");
}
