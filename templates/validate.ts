import type { Field, SectionContent, SectionSchema, SiteContent, TemplateDefinition, TemplateSchema } from "@/templates/types";

// Checks that saved content has every field its template's schema expects,
// in the right shape. Content is saved data, and saved data can be out of
// date or damaged. Checking it once, before drawing, means the template
// itself never has to worry about a missing value.

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// "unknown" means "could be anything": TypeScript then insists we check before using it.
function valueMatches(field: Field, value: unknown): boolean {
  switch (field.type) {
    case "image":
      return isRecord(value) && typeof value.src === "string" && typeof value.alt === "string";
    case "link":
      return isRecord(value) && typeof value.label === "string" && typeof value.href === "string";
    case "list":
      return (
        Array.isArray(value) &&
        value.every(
          (item) =>
            isRecord(item) &&
            typeof item.id === "string" &&
            field.fields.every((inner) => valueMatches(inner, item[inner.key])),
        )
      );
    default:
      // text, longText, email, phone, url, color, font: all stored as plain text
      return typeof value === "string";
  }
}

function sectionMatches(schema: SectionSchema, content: SectionContent | undefined): boolean {
  return isRecord(content) && schema.fields.every((field) => valueMatches(field, content[field.key]));
}

/** True when the content has everything the schema asks for. */
export function contentMatchesSchema(schema: TemplateSchema, content: SiteContent): boolean {
  if (!isRecord(content) || !isRecord(content.site) || !isRecord(content.pages)) return false;
  // The list of switched-off sections is optional, but if it is there it must be a list of addresses.
  if (content.hidden !== undefined && !(Array.isArray(content.hidden) && content.hidden.every((entry) => typeof entry === "string"))) return false;

  const siteOk = schema.site.every((section) => sectionMatches(section, content.site[section.key]));
  const pagesOk = schema.pages.every((page) => {
    const pageContent = content.pages[page.key];
    return isRecord(pageContent) && page.sections.every((section) => sectionMatches(section, pageContent[section.key]));
  });

  return siteOk && pagesOk;
}

/**
 * A website saved before its template gained a setting (e.g. Bright Haven's
 * "Dark mode switch", 2026-12-16) has no value for it, and would fail the
 * check above. This fills in only what is missing, from the template's
 * starter content; nothing the customer saved is changed.
 */
export function withNewFields(template: TemplateDefinition, content: SiteContent): SiteContent {
  if (!isRecord(content) || !isRecord(content.site) || !isRecord(content.pages)) return content;
  const starter = template.starterContent;
  let changed = false;
  const fill = (sections: SectionSchema[], saved: Record<string, unknown>, fresh: Record<string, unknown> | undefined) => {
    const out: Record<string, unknown> = { ...saved };
    for (const section of sections) {
      const have = out[section.key];
      const start = fresh?.[section.key];
      if (!isRecord(start)) continue;
      if (have === undefined) {
        out[section.key] = structuredClone(start);
        changed = true;
      } else if (isRecord(have)) {
        const missing = section.fields.filter((field) => have[field.key] === undefined && start[field.key] !== undefined);
        if (missing.length > 0) {
          out[section.key] = { ...have, ...Object.fromEntries(missing.map((field) => [field.key, structuredClone(start[field.key])])) };
          changed = true;
        }
      }
    }
    return out;
  };
  const site = fill(template.schema.site, content.site, starter.site);
  const pages: Record<string, unknown> = { ...content.pages };
  for (const page of template.schema.pages) {
    const saved = content.pages[page.key];
    if (isRecord(saved)) pages[page.key] = fill(page.sections, saved, starter.pages[page.key]);
  }
  return changed ? ({ ...content, site, pages } as SiteContent) : content;
}
