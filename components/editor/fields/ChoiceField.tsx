import { useId } from "react";
import type { SimpleField } from "@/templates/types";
import { helpClass, inputClass, labelClass } from "@/components/editor/fields/styles";

// A dropdown with a set list of answers, e.g. where a button goes: only the
// parts of the website the template offers, so nothing can point nowhere.

type ChoiceFieldProps = {
  field: SimpleField;
  value: string;
  onChange: (value: string) => void;
};

export default function ChoiceField({ field, value, onChange }: ChoiceFieldProps) {
  const id = useId();
  const helpId = field.help ? `${id}-help` : undefined;
  const options = field.options ?? [];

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
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} aria-describedby={helpId} className={inputClass}>
        {/* A saved value that is no longer offered still shows, so nothing changes by itself. */}
        {!options.some((option) => option.value === value) && <option value={value}>{value || "Choose…"}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
