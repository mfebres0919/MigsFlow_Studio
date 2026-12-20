import type { TemplateDefinition } from "@/templates/types";

/**
 * A hand-written HTML template's pages: the address of each page's HTML file,
 * by page key ("home" is its entry). Empty for a React template.
 */
export function htmlPageUrls(definition: TemplateDefinition): Record<string, string> {
  if (definition.kind !== "html") return {};
  return { home: definition.entry, ...definition.pageEntries };
}
