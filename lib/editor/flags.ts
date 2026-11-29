import type { PreviewFlag } from "@/lib/preview-messages";

// Outlining the fields that still need changing before publishing, inside the
// editor's preview (Miguelle, 2026-11-29: "have whatever section or area
// actually highlighted in that yellow or red ... on the screen as well").
//
// Every element a template marks with a field address (data-edit,
// data-edit-image …) is checked: if its address is a flagged field, or an
// entry inside a flagged list, it gets data-studio-flag="required" or
// "recommended", which app/globals.css (and public/studio-bridge.css for
// hand-written templates) draws as a dashed red or yellow outline. Visitors
// never see it: the outline only exists in the editor's preview.
//
// public/studio-bridge.js has a plain-JavaScript copy of this for the
// hand-written HTML templates. Change both together.

const MARKED = "[data-edit], [data-edit-image]";

export function markFlags(root: ParentNode, flags: PreviewFlag[]): void {
  root.querySelectorAll<HTMLElement>(MARKED).forEach((element) => {
    const path = element.getAttribute("data-edit") || element.getAttribute("data-edit-image") || "";
    let level: PreviewFlag["level"] | null = null;
    for (const flag of flags) {
      if (path !== flag.path && !path.startsWith(`${flag.path}/`)) continue;
      if (flag.level === "required") level = "required";
      else level ??= "recommended";
    }
    if (level) element.dataset.studioFlag = level;
    else delete element.dataset.studioFlag;
  });
}
