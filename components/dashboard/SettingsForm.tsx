"use client";

import { useId, useState, type FormEvent } from "react";
import type { LucideIcon } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

// One settings form (personal details, or business details). The two forms
// work the same way, so they share this component and differ only in the
// fields they are given.

export type SettingsField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel";
  /** Tells the browser what the field is, so it can offer to fill it in. */
  autoComplete: string;
  /** Returns a message if the value is not acceptable, or null if it is. */
  validate?: (value: string) => string | null;
  /** Shown but not editable (the sign-in email). */
  readOnly?: boolean;
  /** A short line under the field. */
  hint?: string;
};

type SettingsFormProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  fields: SettingsField[];
  /** The starting values, by field name. */
  initial: Record<string, string>;
  /** Saves the editable values (Milestone 3.3: to the person's profile). Throws with a message on failure. */
  onSave: (values: Record<string, string>) => Promise<void>;
};

export default function SettingsForm({ title, description, icon, fields, initial, onSave }: SettingsFormProps) {
  const id = useId();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem(null);
    // Check every editable field and collect the messages for the ones that fail.
    const found: Record<string, string> = {};
    for (const field of fields) {
      if (field.readOnly) continue;
      const message = field.validate?.(values[field.name] ?? "");
      if (message) found[field.name] = message;
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // Only the editable fields are sent.
    const editable = Object.fromEntries(fields.filter((field) => !field.readOnly).map((field) => [field.name, values[field.name] ?? ""]));
    setBusy(true);
    try {
      await onSave(editable);
      setSaved(true);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "We couldn't save this just now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title={title} description={description} icon={icon}>
      {/* noValidate: our own messages are used instead of the browser's pop-up bubbles. */}
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        {fields.map((field) => {
          const inputId = `${id}-${field.name}`;
          const error = errors[field.name];
          return (
            <div key={field.name}>
              <label htmlFor={inputId} className="block text-sm font-semibold">
                {field.label}
              </label>
              <input
                id={inputId}
                name={field.name}
                type={field.type}
                autoComplete={field.autoComplete}
                readOnly={field.readOnly}
                aria-describedby={error ? `${inputId}-error` : field.hint ? `${inputId}-hint` : undefined}
                value={values[field.name] ?? ""}
                onChange={(event) => {
                  setValues({ ...values, [field.name]: event.target.value });
                  setSaved(false);
                }}
                // These two tie the error message to the input for screen readers.
                aria-invalid={error ? "true" : undefined}
                className="mt-1.5 block min-h-12 w-full rounded-2xl border border-line-strong bg-panel px-4 py-2 text-fg transition-colors hover:border-accent focus:border-accent read-only:cursor-default read-only:border-line read-only:bg-raised read-only:text-fg-muted read-only:hover:border-line aria-invalid:border-danger"
              />
              {field.hint && !error && (
                <p id={`${inputId}-hint`} className="mt-1.5 text-sm text-fg-muted">
                  {field.hint}
                </p>
              )}
              {error && (
                <p id={`${inputId}-error`} className="mt-1.5 text-sm font-medium text-danger">
                  {error}
                </p>
              )}
            </div>
          );
        })}

        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-5">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </Button>
          {/* role="status" reads the result aloud when it appears. */}
          <p role="status" className="text-sm text-fg-muted">
            {saved && "Saved."}
            {Object.keys(errors).length > 0 && "Some details need fixing. See the messages above."}
          </p>
          {problem && (
            <p role="alert" className="text-sm font-medium text-danger">
              {problem}
            </p>
          )}
        </div>
      </form>
    </Card>
  );
}
