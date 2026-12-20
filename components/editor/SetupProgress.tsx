import { ChevronRight } from "lucide-react";
import type { PublishIssue } from "@/templates/publish-checks";

// "Website setup" at the top of the editing panel (Miguelle, 2026-12-16): how
// many must-change details are done, and a shortcut to the next one, so
// first-time owners know what's left before they can publish.

type SetupProgressProps = {
  issues: PublishIssue[];
  /** All must-change details, done or not (countRequiredFields). */
  total: number;
  onGoTo: (issue: PublishIssue) => void;
};

export default function SetupProgress({
  issues,
  total: requiredTotal,
  onGoTo,
}: SetupProgressProps) {
  const required = issues.filter((issue) => issue.level === "required");
  const requiredDone = Math.max(0, requiredTotal - required.length);
  const suggestions = issues.length - required.length;
  if (requiredTotal === 0) return null;
  const next = required[0];
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-semibold">Website setup</h3>
          <p className="text-sm text-fg-muted">
            {requiredDone} of {requiredTotal} completed
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Website setup"
          aria-valuemin={0}
          aria-valuemax={requiredTotal}
          aria-valuenow={requiredDone}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-raised"
        >
          <div
            // The bar's length is a number, passed as a CSS variable (the handbook's dynamic-value exception).
            style={
              {
                "--done": `${(requiredDone / requiredTotal) * 100}%`,
              } as React.CSSProperties
            }
            className="h-full w-(--done) rounded-full bg-linear-to-r from-signal to-accent transition-[width] duration-500 motion-reduce:transition-none"
          />
        </div>
        <p className="mt-3 text-sm text-fg-muted">
          {required.length === 0
            ? `Ready to publish.${suggestions > 0 ? ` ${suggestions} ${suggestions === 1 ? "suggestion" : "suggestions"} left, if you'd like.` : ""}`
            : `${required.length} required ${required.length === 1 ? "item" : "items"} remaining before publishing.`}
        </p>
      </div>
      {next && (
        <button
          type="button"
          onClick={() => onGoTo(next)}
          className="flex min-h-12 w-full items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-left text-sm hover:bg-raised/60"
        >
          <span className="min-w-0 truncate">
            <span className="font-semibold">Next:</span>{" "}
            <span className="text-fg-muted">{next.where}</span>
          </span>
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0 text-fg-muted"
          />
        </button>
      )}
    </div>
  );
}
