"use client"; // loads data stored in the browser, so it runs in the browser

import { useState } from "react";
import { Eye, EyeOff, PanelsTopLeft } from "lucide-react";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import WebsiteCard from "@/components/dashboard/WebsiteCard";
import { useLoad } from "@/hooks/useLoad";
import { getTemplates, getWebsites, setWebsiteHidden } from "@/lib/data/websites";

// Defined outside the component so it is the same function on every render
// (see hooks/useLoad.ts). Promise.all runs both requests at the same time
// and waits for both.
const loadWebsitesPage = () => Promise.all([getWebsites(), getTemplates()]);

// The body of the My Websites page, in its four states.
export default function WebsitesContent() {
  const { state, reload } = useLoad(loadWebsitesPage);
  // Hide and Unhide change these right away, without loading the whole list again.
  const [hiddenNow, setHiddenNow] = useState<Record<string, boolean>>({});
  const [showHidden, setShowHidden] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [hideError, setHideError] = useState("");

  if (state.status === "loading") return <LoadingState label="Loading your websites" />;

  if (state.status === "error") {
    return <ErrorState title="Your websites could not be loaded" message={state.message} onRetry={reload} />;
  }

  // From here TypeScript knows the status is "success", so state.data exists.
  const [websites, templates] = state.data;

  if (websites.length === 0) {
    return (
      <EmptyState
        icon={PanelsTopLeft}
        title="You have no websites yet"
        description="When you buy a template it appears here, ready to edit."
        action={<Button href="/templates">Browse templates</Button>}
      />
    );
  }

  const isHidden = (id: string, saved: boolean) => hiddenNow[id] ?? saved;
  const hiddenCount = websites.filter((website) => isHidden(website.id, website.hidden)).length;
  const shown = websites.filter((website) => showHidden || !isHidden(website.id, website.hidden));

  async function toggleHidden(id: string, hide: boolean) {
    setBusyId(id);
    setHideError("");
    try {
      await setWebsiteHidden(id, hide);
      setHiddenNow((now) => ({ ...now, [id]: hide }));
    } catch (error) {
      setHideError(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid gap-6">
      {/* Hidden websites (Miguelle, 2026-12-16): out of the list, not deleted or taken offline. */}
      {hiddenCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-panel px-4 py-3 text-sm">
          <p className="text-fg-muted" aria-live="polite">
            {hiddenCount === 1 ? "1 website is hidden." : `${hiddenCount} websites are hidden.`}
          </p>
          <Button size="sm" variant="secondary" aria-pressed={showHidden} onClick={() => setShowHidden((on) => !on)}>
            {showHidden ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
            {showHidden ? "Leave hidden ones out" : "Show hidden websites"}
          </Button>
        </div>
      )}
      {hideError && (
        <p role="alert" className="text-sm font-medium text-danger">
          {hideError}
        </p>
      )}

      {shown.length === 0 ? (
        <EmptyState
          icon={EyeOff}
          title="All your websites are hidden"
          description="They're still safe, and published ones are still live. Show them again whenever you like."
          action={<Button onClick={() => setShowHidden(true)}>Show hidden websites</Button>}
        />
      ) : (
        <ul role="list" className="grid gap-6 md:grid-cols-2">
          {shown.map((website) => (
            // "key" lets React tell the cards apart when the list changes.
            <li key={website.id} className="grid">
              <WebsiteCard
                website={{ ...website, hidden: isHidden(website.id, website.hidden) }}
                template={templates.find((template) => template.id === website.templateId)}
                hideBusy={busyId === website.id}
                onToggleHidden={(hide) => toggleHidden(website.id, hide)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
