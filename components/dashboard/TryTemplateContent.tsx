"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import { useLoad } from "@/hooks/useLoad";
import { templates } from "@/lib/mock/templates";
import { tryTemplate } from "@/lib/data/websites";
import { clearPicks, readPicks } from "@/lib/try-picks";

// Puts a template on the practice website, then opens the editor. If the
// practice website uses another template, it asks first: switching starts
// the practice website over with the new template's sample text.
export default function TryTemplateContent({ templateId, templateName }: { templateId: string; templateName: string }) {
  const router = useRouter();
  const { state, reload } = useLoad(useCallback(() => tryTemplate(templateId, false, readPicks(templateId)), [templateId]));
  const [switching, setSwitching] = useState(false);
  const [switchError, setSwitchError] = useState("");

  const ready = state.status === "success" && state.data.status === "ready" ? state.data.websiteId : null;
  useEffect(() => {
    if (!ready) return;
    clearPicks(); // the choices from the homepage's demo are in the website now
    router.replace(`/dashboard/websites/${ready}/edit`);
  }, [ready, router]);

  if (state.status === "loading" || ready) return <LoadingState label={`Opening ${templateName} in the editor`} />;
  if (state.status === "error") {
    return <ErrorState title="The template could not be opened" message={state.message} onRetry={reload} />;
  }

  const current = state.data.status === "confirm" ? state.data.currentTemplateId : "";
  const currentName = templates.find((template) => template.id === current)?.name ?? "another template";

  async function switchTemplate() {
    setSwitching(true);
    setSwitchError("");
    try {
      const result = await tryTemplate(templateId, true, readPicks(templateId));
      if (result.status !== "ready") return;
      clearPicks();
      router.replace(`/dashboard/websites/${result.websiteId}/edit`);
    } catch (error) {
      setSwitchError(error instanceof Error ? error.message : "Something went wrong.");
      setSwitching(false);
    }
  }

  // Same template, but with new choices from the homepage's demo.
  const sameTemplate = current === templateId;
  if (sameTemplate) {
    return (
      <Card title="Use the choices you just made?" icon={RefreshCw}>
        <p className="max-w-prose text-fg-muted">
          Your practice website already uses {templateName}. Putting in the name, headline and color you chose starts it over, so any
          other changes you made to it are lost. Websites you bought are not touched.
        </p>
        {switchError && (
          <p role="alert" className="mt-4 text-danger">
            {switchError}
          </p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={switchTemplate} disabled={switching}>
            {switching ? "Starting over…" : "Use my new choices"}
          </Button>
          <Button
            variant="secondary"
            disabled={switching}
            onClick={() => {
              clearPicks();
              reload();
            }}
          >
            Keep it as it is
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card title={`Switch your practice website to ${templateName}?`} icon={RefreshCw}>
      <p className="max-w-prose text-fg-muted">
        Your practice website uses {currentName} right now. Switching starts it over with {templateName}&apos;s sample text, so any
        changes you made to it are lost. Websites you bought are not touched.
      </p>
      {switchError && (
        <p role="alert" className="mt-4 text-danger">
          {switchError}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={switchTemplate} disabled={switching}>
          {switching ? "Switching…" : `Switch to ${templateName}`}
        </Button>
        <Button href="/dashboard/websites" variant="secondary">
          Keep {currentName}
        </Button>
      </div>
    </Card>
  );
}
