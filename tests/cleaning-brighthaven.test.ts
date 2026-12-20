// The Bright Haven template (an HTML template): its markers, schema and content agree. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contentMatchesSchema, withNewFields } from "../templates/validate.ts";
import { findPublishIssues } from "../templates/publish-checks.ts";
import type { Field, SiteContent, TemplateDefinition, TemplateSchema } from "../templates/types.ts";

const folder = "public/site-templates/cleaning-brighthaven/";
const pages = ["index.html", "privacy-policy/index.html", "accessibility/index.html"].map((file) => readFileSync(folder + file, "utf8"));
const sample = JSON.parse(readFileSync("templates/cleaning-brighthaven/sample-content.json", "utf8")) as SiteContent;

const { schema } = (await import("../templates/cleaning-brighthaven/schema.ts")) as { schema: TemplateSchema };

// Every field address in the schema, with list entries written as "…/items/*/name".
function schemaAddresses(): Set<string> {
  const out = new Set<string>();
  const add = (where: string, section: string, fields: Field[]) =>
    fields.forEach((field) => {
      if (field.type === "list") field.fields.forEach((inner) => out.add(`${where}/${section}/${field.key}/*/${inner.key}`));
      else out.add(`${where}/${section}/${field.key}`);
    });
  schema.site.forEach((section) => add("site", section.key, section.fields));
  schema.pages.forEach((page) => page.sections.forEach((section) => add(page.key, section.key, section.fields)));
  return out;
}

// Every address marked in the HTML, list entries the same way.
function markedAddresses(): Set<string> {
  const out = new Set<string>();
  const lists = new Set<string>();
  for (const html of pages) {
    for (const match of html.matchAll(/data-edit-list="([^"]+)"/g)) lists.add(match[1]);
    for (const match of html.matchAll(/data-(?:edit|mirror|edit-image|edit-tel|edit-sms|edit-mailto|edit-href|edit-content|edit-map-embed|edit-show|edit-hide)="([^"]+)"/g)) out.add(match[1]);
    for (const match of html.matchAll(/data-edit-attr="([^"]+)"/g)) match[1].split(",").forEach((pair) => out.add(pair.slice(pair.indexOf(":") + 1).trim()));
  }
  return new Set(
    [...out].map((address) => {
      const parts = address.split("/");
      return parts.length === 5 && lists.has(parts.slice(0, 3).join("/")) ? [...parts.slice(0, 3), "*", parts[4]].join("/") : address;
    }),
  );
}

test("every schema field is marked on a page, and every marker is a schema field", () => {
  const fields = schemaAddresses();
  const marked = markedAddresses();
  // Colors are applied through data-studio-colors on <html>, not a marker.
  const colors = ["site/brand/primary", "site/brand/accent", "site/brand/navy"];
  assert.deepEqual([...fields].filter((address) => !marked.has(address) && !colors.includes(address)), [], "fields with no marker");
  assert.deepEqual([...marked].filter((address) => !fields.has(address)), [], "markers with no field");
  for (const color of colors) assert.ok(pages[0].includes(color), color);
});

test("sample and starter content match the schema", async () => {
  const { starterContent } = (await import("../templates/cleaning-brighthaven/content.ts")) as { starterContent: SiteContent };
  assert.ok(contentMatchesSchema(schema, sample), "sample");
  assert.ok(contentMatchesSchema(schema, starterContent), "starter");
  // A website saved before the "Dark mode switch" existed still opens, with the switch on.
  const older = structuredClone(sample) as typeof sample;
  delete (older.site.brand as Record<string, unknown>).darkMode;
  assert.ok(!contentMatchesSchema(schema, older), "older content lacks the new setting");
  const filled = withNewFields({ schema, starterContent } as TemplateDefinition, older);
  assert.ok(contentMatchesSchema(schema, filled), "filled in");
  assert.equal((filled.site.brand as Record<string, unknown>).darkMode, "on");
  assert.equal((filled.site.brand as Record<string, unknown>).navy, "#0b2a6f", "saved values kept");
  assert.equal(JSON.stringify(starterContent).includes("Bright Haven"), false, "starter still names Bright Haven");
  assert.equal(JSON.stringify(starterContent).includes("555"), false, "starter still has the sample phone");
});

test("a new website must change its contact details and review before publishing", async () => {
  const { starterContent } = (await import("../templates/cleaning-brighthaven/content.ts")) as { starterContent: SiteContent };
  const template = { kind: "html", entry: "/x.html", schema, starterContent } as unknown as TemplateDefinition;
  const required = findPublishIssues(template, starterContent).filter((issue) => issue.level === "required").map((issue) => issue.path);
  for (const path of ["site/contact/phone", "site/business/name", "home/review/quote", "home/gallery/kitchens"]) assert.ok(required.includes(path), path);
  // Switching the gallery and review off clears their checks.
  const hidden = { ...starterContent, hidden: ["home/gallery", "home/review"] };
  const left = findPublishIssues(template, hidden).map((issue) => issue.path);
  assert.equal(left.some((path) => path.startsWith("home/gallery") || path.startsWith("home/review")), false);
});

test("services: tab, card and form choice share each entry's id", () => {
  const home = pages[0];
  const items = (sample.pages.home.services.items as { id: string }[]).map((item) => item.id);
  assert.equal(items.length, 5);
  for (const id of items) {
    assert.ok(home.includes(`id="services-tab-${id}" `), `tab ${id}`);
    assert.ok(home.includes(`id="services-panel-${id}" data-edit-item="${id}"`), `card ${id}`);
    assert.ok(home.includes(`<div class="contact-topic" data-edit-item="${id}">`), `form choice ${id}`);
  }
});
