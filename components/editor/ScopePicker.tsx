import { FileText, Settings2 } from "lucide-react";
import type { PageSchema } from "@/templates/types";
import { SITE_SCOPE, type PublishIssue } from "@/templates/publish-checks";

// Chooses what the form shows (redesign, Miguelle 2026-12-16): first the two
// kinds of editing, side by side, "Pages" (one page at a time) or "Site
// settings" (what every page shares). Under Pages, a tab for each page.
// A red dot marks anything that still holds details that must be changed.

type ScopePickerProps = {
  pages: PageSchema[];
  scope: string;
  /** The page last shown, which "Pages" goes back to. */
  lastPage: string;
  issues: PublishIssue[];
  onChange: (scope: string) => void;
};

const mode =
  "inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-fg-muted transition-colors hover:text-fg aria-pressed:bg-accent aria-pressed:text-white aria-pressed:shadow-[0_8px_20px_-10px_rgb(11_60_255/0.8)]";
const tab =
  "relative -mb-px inline-flex min-h-10 shrink-0 items-center gap-1.5 border-b-2 border-transparent px-2.5 text-sm font-semibold whitespace-nowrap text-fg-muted hover:text-fg aria-pressed:border-accent aria-pressed:text-fg";

export default function ScopePicker({ pages, scope, lastPage, issues, onChange }: ScopePickerProps) {
  const onSite = scope === SITE_SCOPE;
  const mustChange = (keys: string[]) => issues.some((issue) => keys.includes(issue.scope) && issue.level === "required");

  // The red dot: only a color, so the same fact is also written for screen readers.
  const dot = (show: boolean, onBlue = false) =>
    show && (
      <>
        <span aria-hidden="true" className={`size-2 rounded-full ${onBlue ? "bg-white" : "bg-danger"}`} />
        <span className="sr-only">(has details that must be changed)</span>
      </>
    );

  return (
    <div className="grid gap-2">
      <div role="group" aria-label="What to edit" className="flex gap-1 rounded-2xl bg-raised p-1">
        <button type="button" aria-pressed={!onSite} onClick={() => onChange(lastPage)} className={mode}>
          <FileText aria-hidden="true" className="size-4" />
          Pages
          {dot(mustChange(pages.map((page) => page.key)), !onSite)}
        </button>
        <button type="button" aria-pressed={onSite} onClick={() => onChange(SITE_SCOPE)} className={mode}>
          <Settings2 aria-hidden="true" className="size-4" />
          Site settings
          {dot(mustChange([SITE_SCOPE]), onSite)}
        </button>
      </div>

      {/* Pages: one tab per page. Scrolls sideways on a narrow screen rather than wrapping. */}
      {!onSite && (
        <div role="group" aria-label="Page" className="-mx-1 flex [scrollbar-width:none] overflow-x-auto border-b border-line px-1">
          {pages.map((page) => (
            <button key={page.key} type="button" aria-pressed={scope === page.key} onClick={() => onChange(page.key)} className={tab}>
              {page.label}
              {dot(mustChange([page.key]))}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
