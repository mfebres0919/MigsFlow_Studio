import type { Deployment } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { deploymentFromRow, type DeploymentRow } from "@/lib/data/rows";

// Publish history, from the database (Milestone 3.3). Written only by the
// database's publish_website() function.

/** Every time the customer's websites were published, newest first. */
export async function getDeployments(): Promise<Deployment[]> {
  const { data, error } = await createClient()
    .from("deployments")
    .select("id, website_id, at, status")
    .order("at", { ascending: false });
  if (error) throw new Error("We couldn't load your publish history just now.");
  return (data as DeploymentRow[]).map(deploymentFromRow);
}
