import { applyPicks, type TryPicks } from "@/lib/try-picks";
import type { ActivityItem, Template, Website } from "@/lib/types";
import type { SiteContent } from "@/templates/types";
import { templates } from "@/lib/mock/templates";
import { starterContent } from "@/templates/cleaning-fresh/content";
import { brandColorOf } from "@/templates/brand-color";
import { getTemplateDefinition } from "@/templates/registry";
import { createClient } from "@/lib/supabase/client";
import { websiteFromRow, type WebsiteRow } from "@/lib/data/rows";

// The doorway for websites and templates (see lib/data/README.md).
//
// Since Milestone 3.3 these read and write the Supabase database, from the
// browser, as the signed-in person. The database's own rules (Row Level
// Security, supabase/migrations/0001_studio_tables.sql) make sure each
// person only ever reaches their own websites, whatever this code asks for.
// (Before 3.3 they used sample data kept in the browser's localStorage.)

/** Turns a database error into a message a person can act on. */
function failed(what: string): never {
  throw new Error(`We couldn't ${what} just now. Check your connection and try again.`);
}

/** The template every new account's practice website starts from (Miguelle, 2026-11-29). */
const PRACTICE_TEMPLATE = "cleaning-fresh";

/** Every website the signed-in customer owns, most recently edited first. */
export async function getWebsites(): Promise<Website[]> {
  const supabase = createClient();
  const { data, error } = await supabase.from("websites").select("*").order("updated_at", { ascending: false });
  if (error) failed("load your websites");
  if (data.length > 0) return (data as WebsiteRow[]).map(websiteFromRow);

  // No websites yet: a new account. Make its practice website (the database
  // makes one only once per account, however often this asks).
  const content = structuredClone(starterContent) as unknown as SiteContent;
  const { data: made, error: makeError } = await supabase.rpc("create_practice_website", {
    template: PRACTICE_TEMPLATE,
    site_name: "Practice website",
    content,
    color: brandColorOf(content),
  });
  if (makeError) failed("set up your practice website");
  return ((made ?? []) as WebsiteRow[]).map(websiteFromRow);
}

/** One website by its id, or null when the customer has no website with that id. */
export async function getWebsite(id: string): Promise<Website | null> {
  const { data, error } = await createClient().from("websites").select("*").eq("id", id).maybeSingle();
  // An address with a made-up id is "not found", not an error.
  if (error) return error.code === "22P02" ? null : failed("load this website");
  return data ? websiteFromRow(data as WebsiteRow) : null;
}

// The catalog itself lives in lib/data/templates.ts; this is the same list,
// kept here so the dashboard's pages can ask for websites and templates together.
export async function getTemplates(): Promise<Template[]> {
  return templates;
}

/** Hides a website from the My Websites list, or shows it again. Nothing else changes. */
export async function setWebsiteHidden(id: string, hidden: boolean): Promise<void> {
  const { error } = await createClient().from("websites").update({ hidden }).eq("id", id);
  if (error) failed(hidden ? "hide this website" : "show this website");
}

/* ---------- Trying a template ---------- */

export type TryTemplateResult =
  | { status: "ready"; websiteId: string }
  /** The practice website uses another template; switching starts it over, so ask first. */
  | { status: "confirm"; currentTemplateId: string };

/**
 * "Try it in the editor" on a template's page (2026-12-16). Every account
 * has one free practice website; this puts the chosen template on it.
 * A practice website on another template is only switched once the
 * customer agrees (pass confirmed), because switching resets its content.
 */
export async function tryTemplate(templateId: string, confirmed = false, picks: TryPicks | null = null): Promise<TryTemplateResult> {
  const definition = getTemplateDefinition(templateId);
  if (!definition) throw new Error("That template doesn't exist.");
  const starter = structuredClone(definition.starterContent) as SiteContent;
  // The name, headline and color chosen in the homepage's demo, if they came from there.
  const content = picks ? applyPicks(starter, picks, ["Your Business Name", "Your Business"]) : starter;
  const color = brandColorOf(content);
  const supabase = createClient();

  const { data: practice, error } = await supabase.from("websites").select("id, template_id").eq("is_practice", true).maybeSingle();
  if (error) failed("open your practice website");

  if (!practice) {
    const { data: made, error: makeError } = await supabase.rpc("create_practice_website", {
      template: templateId,
      site_name: "Practice website",
      content,
      color,
    });
    const site = (made ?? [])[0] as WebsiteRow | undefined;
    if (makeError || !site) failed("set up your practice website");
    return { status: "ready", websiteId: site.id };
  }

  // Already on this template: open it as it is. With choices from the demo,
  // ask first, because putting them in starts the website over.
  if (practice.template_id === templateId && !picks) return { status: "ready", websiteId: practice.id };
  if (!confirmed) return { status: "confirm", currentTemplateId: practice.template_id };

  const { data: id, error: switchError } = await supabase.rpc("switch_practice_template", { template: templateId, content, color });
  if (switchError || typeof id !== "string") failed("switch your practice website");
  return { status: "ready", websiteId: id };
}

/* ---------- Saving and publishing ---------- */

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// The website's name and thumbnail color follow its content. Every template
// keeps the name in site.business.name; the color is site.brand.color (or .primary).
function summaryFrom(content: SiteContent, fallback: Website): Pick<Website, "name" | "brandColor"> {
  const business = content.site.business;
  // Some templates split the name in two so the last word can be highlighted.
  const name = [business?.name, business?.nameAccent]
    .filter((part): part is string => typeof part === "string" && part.trim() !== "")
    .join(" ");
  return {
    name: (name || fallback.name).slice(0, 200),
    brandColor: brandColorOf(content, fallback.brandColor),
  };
}

// Ends a sentence with a full stop, unless the name it ends with already has one ("Brightside Cleaning Co.").
const sentence = (text: string) => (text.endsWith(".") ? text : `${text}.`);

/**
 * Adds a line to "Recent activity". Saving many times in a row updates one
 * line instead of adding ten. A failure here never stops the save itself.
 */
export async function noteActivity(item: Pick<ActivityItem, "kind" | "message" | "websiteId">): Promise<void> {
  const supabase = createClient();
  const { data: latest } = await supabase
    .from("activity")
    .select("id, kind, website_id")
    .order("at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latest && latest.kind === item.kind && latest.website_id === item.websiteId) {
    await supabase.from("activity").update({ message: item.message, at: new Date().toISOString() }).eq("id", latest.id);
    return;
  }
  await supabase.from("activity").insert({ kind: item.kind, message: item.message, website_id: item.websiteId });
}

/**
 * Saves the customer's edits as the draft. The published copy is NOT touched:
 * visitors keep seeing the last published version until Publish is pressed.
 */
export async function saveDraft(id: string, draft: SiteContent): Promise<Website> {
  const current = await getWebsite(id);
  if (!current) throw new Error("This website no longer exists.");
  const summary = summaryFrom(draft, current);
  const { data, error } = await createClient()
    .from("websites")
    .update({
      draft,
      name: summary.name,
      brand_color: summary.brandColor,
      has_unpublished_changes: current.status === "published" && !same(draft, current.published),
    })
    .eq("id", id)
    .select("*")
    .single();
  if (error) failed("save your changes");
  await noteActivity({ kind: "edited", message: sentence(`You edited ${summary.name}`), websiteId: id });
  return websiteFromRow(data as WebsiteRow);
}

/**
 * SIMULATED. Copies the draft over the published copy and marks the website
 * as live, in the database (publish_website). Nothing is put online yet;
 * Phase 5 adds the real publishing steps.
 */
export async function publishWebsite(id: string): Promise<Website> {
  const { data, error } = await createClient().rpc("publish_website", { website: id });
  const row = (data as WebsiteRow[] | null)?.[0];
  if (error || !row) failed("publish this website");
  const website = websiteFromRow(row);
  await noteActivity({ kind: "published", message: sentence(`You published ${website.name}`), websiteId: id });
  return website;
}
