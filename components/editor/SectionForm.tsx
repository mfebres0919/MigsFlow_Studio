import { useId } from "react";
import { ChevronDown, EyeOff } from "lucide-react";
import FieldRenderer, { type FieldContext } from "@/components/editor/FieldRenderer";
import type { PublishIssue } from "@/templates/publish-checks";
import type { FieldValue, SectionContent, SectionSchema } from "@/templates/types";

// One group of fields in the editor, e.g. "Business details". It folds open
// and shut so a long page of settings stays manageable.
//
// A section the template lets customers switch off (schema: hideable) also
// gets a Show / Hide switch beside its name. A hidden section keeps its
// fields, so switching it back on brings everything back.

type SectionFormProps = {
  section: SectionSchema;
  content: SectionContent;
  open: boolean;
  onToggle: (open: boolean) => void;
  onFieldChange: (fieldKey: string, value: FieldValue) => void;
  context: FieldContext;
  /** Set when this section still holds placeholder content: "required" must be changed before publishing. */
  flag?: "required" | "recommended";
  /** The fields in this section that still hold placeholders, outlined with a note under each. */
  fieldIssues?: PublishIssue[];
  /** Only for hideable sections: whether it is switched off, and how to change that. */
  visibility?: { hidden: boolean; onChange: (hidden: boolean) => void };
  /** Its place on the page, top to bottom (1, 2, 3 …). Left out for settings that aren't a part of the page. */
  number?: number;
  /** Shown under the name while closed, instead of the description (e.g. a small Google result preview). */
  summary?: React.ReactNode;
};

// The small note beside a section's name. Words carry the meaning; the color backs it up.
const flags = {
  required: { text: "Must change", className: "text-danger", dot: "bg-danger" },
  recommended: { text: "Suggested", className: "text-warning", dot: "bg-warning" },
};

export default function SectionForm({
  section,
  content,
  open,
  onToggle,
  onFieldChange,
  context,
  flag,
  fieldIssues = [],
  visibility,
  number,
  summary,
}: SectionFormProps) {
  const bodyId = useId();

  return (
    // data-section-open lets the editor find the open section when a field is clicked in the preview.
    // Redesign (Miguelle, 2026-12-16): one row of a "layers" list, like a design
    // tool's, instead of a separate floating card. The list draws the lines between rows.
    <section data-section-open={open} data-section-key={section.key} className="min-w-0">
      <div className={`flex items-center transition-colors ${open ? "bg-band" : "hover:bg-raised/50"}`}>
        <h3 className="min-w-0 flex-1">
          {/* aria-expanded tells screen readers whether the section is open;
            aria-controls says which element it opens. */}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => onToggle(!open)}
            // An open row gets a blue bar down its left edge.
            className={`relative flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left font-semibold ${
              open ? "before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-linear-to-b before:from-signal before:to-accent" : ""
            }`}
          >
            {/* The section's place on the page, so the list reads top to bottom like the website. */}
            {number !== undefined && (
              <span
                aria-hidden="true"
                className={`w-6 shrink-0 font-display text-sm font-bold tabular-nums ${open ? "text-signal" : "text-fg-muted"}`}
              >
                {String(number).padStart(2, "0")}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className={`block ${visibility?.hidden ? "text-fg-muted line-through decoration-1" : ""}`}>{section.label}</span>
              {/* Under the name: the notes, then (closed) a line of what's in it, so the list is easy to scan. */}
              {(visibility?.hidden || flag || (!open && (summary || section.description))) && (
                <span className="mt-1 flex min-w-0 items-center gap-x-3 text-sm font-normal">
                  {visibility?.hidden && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-fg-muted">
                      <EyeOff aria-hidden="true" className="size-3.5" />
                      Hidden
                    </span>
                  )}
                  {flag && (
                    <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold ${flags[flag].className}`}>
                      <span aria-hidden="true" className={`size-1.5 rounded-full ${flags[flag].dot}`} />
                      {flags[flag].text}
                    </span>
                  )}
                  {!open && !summary && section.description && (
                    <span aria-hidden="true" className="min-w-0 truncate text-fg-muted">
                      {section.description}
                    </span>
                  )}
                </span>
              )}
              {!open && summary && (
                <span aria-hidden="true" className="mt-2 block min-w-0 font-normal">
                  {summary}
                </span>
              )}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`size-5 shrink-0 text-fg-muted transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180 text-signal" : ""}`}
            />
          </button>
        </h3>

        {/* The Show / Hide switch. It sits beside the heading button, not inside
          it: a button inside a button is not allowed. role="switch" makes
          screen readers announce it as "on" or "off". */}
        {visibility && (
          <button
            type="button"
            role="switch"
            aria-checked={!visibility.hidden}
            onClick={() => visibility.onChange(!visibility.hidden)}
            className="mr-2 grid min-h-11 min-w-11 shrink-0 place-items-center"
          >
            <span
              aria-hidden="true"
              className={`relative h-5 w-9 rounded-full transition-colors motion-reduce:transition-none ${visibility.hidden ? "bg-line-strong/60" : "bg-accent"}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform motion-reduce:transition-none ${visibility.hidden ? "" : "translate-x-4"}`}
              />
            </span>
            <span className="sr-only">Show {section.label} on your website</span>
          </button>
        )}
      </div>

      {/* The smooth open and close. A browser cannot animate "height: auto",
          but it can animate a grid row from 0fr (no height) to 1fr (as tall
          as the content). The inner element hides what does not fit yet.
          "inert" keeps a closed section's inputs out of reach of the Tab key
          and screen readers. People who ask for reduced motion get no animation. */}
      <div
        id={bodyId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        {/* "relative" is needed here too. A closed section's content is still
            laid out at full height and merely hidden. Its visually hidden
            helpers are positioned absolutely, and without "relative" they
            escape this hiding and add a tall blank area to the bottom of the panel. */}
        <div className="relative min-h-0 overflow-hidden">
          {/* data-section-body and data-field let the editor find a field's
              input when its text is clicked in the preview. */}
          <div data-section-body className="grid gap-5 border-t border-line px-4 py-5">
            {visibility?.hidden && (
              <p className="rounded-control bg-raised px-3 py-2 text-sm text-fg-muted">
                This section is hidden from your website. What you entered is kept: switch it back on any time.
              </p>
            )}
            {section.description && <p className="text-sm text-fg-muted">{section.description}</p>}
            {section.fields.map((field) => {
              // Still a placeholder? Outline the field in the same red or yellow
              // as the note beside the section's name, and say what to do.
              const issue = fieldIssues.find((item) => item.fieldKey === field.key);
              return (
                <div
                  key={field.key}
                  data-field={field.key}
                  data-flag={issue?.level}
                  className="rounded-control data-flag:-mx-2 data-flag:border-l-4 data-flag:px-2 data-flag:py-2 data-[flag=recommended]:border-warning data-[flag=recommended]:bg-warning/10 data-[flag=required]:border-danger data-[flag=required]:bg-danger/10"
                >
                  {issue && (
                    <p className={`mb-2 text-sm font-medium ${issue.level === "required" ? "text-danger" : "text-warning"}`}>
                      {flags[issue.level].text}: {issue.problem}
                    </p>
                  )}
                  <FieldRenderer
                    field={field}
                    value={content[field.key]}
                    onChange={(value) => onFieldChange(field.key, value)}
                    context={context}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
