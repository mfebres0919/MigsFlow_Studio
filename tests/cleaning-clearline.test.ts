// The Clearline template (an HTML template): its markers, schema and content agree,
// and its brand color warnings catch colors the design can't carry. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contentMatchesSchema } from "../templates/validate.ts";
import { findPublishIssues } from "../templates/publish-checks.ts";
import { colorWarnings, contrast, mixColors } from "../templates/color.ts";
import type { Field, SimpleField, SiteContent, TemplateDefinition, TemplateSchema } from "../templates/types.ts";

const folder = "public/site-templates/cleaning-clearline/";
const pages = ["index.html", "privacy-policy/index.html", "accessibility/index.html"].map((file) => readFileSync(folder + file, "utf8"));

const { schema } = (await import("../templates/cleaning-clearline/schema.ts")) as { schema: TemplateSchema };
const { sampleContent, starterContent } = (await import("../templates/cleaning-clearline/content.ts")) as { sampleContent: SiteContent; starterContent: SiteContent };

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
  // The color is applied through data-studio-colors on <html>, not a marker.
  assert.deepEqual([...fields].filter((address) => !marked.has(address) && address !== "site/brand/accent"), [], "fields with no marker");
  assert.deepEqual([...marked].filter((address) => !fields.has(address)), [], "markers with no field");
  for (const html of pages) assert.ok(html.includes('data-studio-colors="--color-accent:site/brand/accent"'), "color on every page");
});

test("every hideable section is marked, and only those", () => {
  const hideable = schema.pages.flatMap((page) => page.sections.filter((section) => section.hideable).map((section) => `${page.key}/${section.key}`));
  const marked = new Set(pages.flatMap((html) => [...html.matchAll(/data-edit-section="([^"]+)"/g)].map((match) => match[1])));
  assert.deepEqual([...marked].sort(), [...hideable].sort());
});

test("sample and starter content match the schema", () => {
  assert.ok(contentMatchesSchema(schema, sampleContent), "sample");
  assert.ok(contentMatchesSchema(schema, starterContent), "starter");
  const starter = JSON.stringify(starterContent);
  assert.equal(starter.includes("Clearline"), false, "starter still names Clearline");
  assert.equal(starter.includes("555"), false, "starter still has the sample phone");
  assert.equal(starter.includes("clearline.example"), false, "starter still has the sample email");
});

test("a new website must change its contact details and gallery before publishing", () => {
  const template = { kind: "html", entry: "/x.html", schema, starterContent } as unknown as TemplateDefinition;
  const required = findPublishIssues(template, starterContent).filter((issue) => issue.level === "required").map((issue) => issue.path);
  for (const path of ["site/business/name", "site/contact/phone", "site/contact/email", "site/contact/area", "home/gallery/photos"]) assert.ok(required.includes(path), path);
  // Switching the gallery off clears its check.
  const left = findPublishIssues(template, { ...starterContent, hidden: ["home/gallery"] }).map((issue) => issue.path);
  assert.equal(left.some((path) => path.startsWith("home/gallery")), false);
});

test("services: card, form choice and footer line share each entry's id", () => {
  const items = (sampleContent.pages.home.services.items as { id: string }[]).map((item) => item.id);
  assert.equal(items.length, 4);
  for (const id of items) {
    assert.ok(pages[0].includes(`<li class="service-card" data-reveal data-edit-item="${id}"`), `card ${id}`);
    assert.ok(pages[0].includes(`<div class="contact-topic" data-edit-item="${id}"`), `form choice ${id}`);
    for (const html of pages) assert.ok(html.includes(`<li data-edit-item="${id}" data-mirror="home/services/items/${id}/title">`), `footer line ${id}`);
  }
});

test("brand color warnings", () => {
  const field = schema.site.find((section) => section.key === "brand")!.fields[0] as SimpleField;
  const warnings = (color: string) => colorWarnings(field.contrastChecks, color).length;
  assert.equal(warnings("#09d202"), 0, "the sample green");
  assert.equal(warnings("#1d63ed"), 1, "a mid blue is too dark for black text");
  assert.equal(warnings("#0b2a6f"), 1, "navy is too dark for black text");
  assert.equal(warnings("#ffff66"), 1, "a pale yellow makes the icons too faint");
  assert.equal(warnings("#ffc0cb"), 0, "light pink is fine");
  assert.equal(mixColors("#ffffff", "#000000", 0.5), "#808080");

  // Every color with no warning also keeps the template's other pairings readable
  // (studio-handoff.md section 4): white text on the darkest green (4.5:1), and the
  // light highlight green as large text on the dark gradient's lightest corner (3:1).
  for (let r = 0; r < 256; r += 17)
    for (let g = 0; g < 256; g += 17)
      for (let b = 0; b < 256; b += 17) {
        const color = `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
        if (warnings(color) > 0) continue;
        assert.ok(contrast(mixColors(color, "#002a3a", 0.3), "#ffffff") >= 4.5, `${color}: white on --color-accent-darkest`);
        assert.ok(contrast(mixColors(color, "#ffffff", 0.45), mixColors(color, "#002a3a", 0.38)) >= 3, `${color}: --color-accent-mark on the gradient`);
      }
});
