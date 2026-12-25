import { useId } from "react";
import type { SimpleField } from "@/templates/types";
import { colorWarnings } from "@/templates/color";
import { helpClass, labelClass } from "@/components/editor/fields/styles";

// A color picker. The browser's own picker does the work. A template can ask
// for readability checks (schema: contrastChecks, 2026-12-20); a color that
// fails one gets a plain-words warning under the picker. It's a warning, not
// a block: the customer may keep the color.

type ColorFieldProps = {
  field: SimpleField;
  value: string;
  onChange: (value: string) => void;
};

export default function ColorField({ field, value, onChange }: ColorFieldProps) {
  const id = useId();
  const helpId = field.help ? `${id}-help` : undefined;
  const warningId = `${id}-warning`;
  const warnings = colorWarnings(field.contrastChecks, value);

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {field.label}
      </label>
      {field.help && (
        <p id={helpId} className={helpClass}>
          {field.help}
        </p>
      )}
      <div className="mt-1.5 flex items-center gap-3">
        <input
          id={id}
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={[helpId, warnings.length > 0 ? warningId : undefined].filter(Boolean).join(" ") || undefined}
          className="h-11 w-16 cursor-pointer rounded-control border border-line-strong bg-ink p-1"
        />
        {/* The color's code, for anyone who needs to match it elsewhere. */}
        <span className="text-sm text-fg-muted">{value}</span>
      </div>
      {/* Always in the page (empty when fine), so screen readers announce a new warning. */}
      <div id={warningId} aria-live="polite">
        {warnings.map((warning) => (
          <p key={warning} className="mt-2 rounded-control border border-warning/50 bg-warning/10 px-3 py-2 text-sm">
            <span className="font-semibold text-warning">Hard to read: </span>
            {warning}
          </p>
        ))}
      </div>
    </div>
  );
}
