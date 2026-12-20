import { Eye, EyeOff } from "lucide-react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import WebsiteStatusBadge from "@/components/dashboard/WebsiteStatusBadge";
import WebsiteThumbnail from "@/components/dashboard/WebsiteThumbnail";
import { formatDate, formatTimeAgo } from "@/lib/format";
import { editHref, previewHref } from "@/lib/website-status";
import type { Template, Website } from "@/lib/types";

// One website on the My Websites page: picture, name, status, facts, actions.

type WebsiteCardProps = {
  website: Website;
  /** The template it was made from. "| undefined" because a lookup can come back empty. */
  template: Template | undefined;
  /** Hide or Unhide (My Websites only). Leave out to show no such button. */
  onToggleHidden?: (hide: boolean) => void;
  hideBusy?: boolean;
};

export default function WebsiteCard({ website, template, onToggleHidden, hideBusy = false }: WebsiteCardProps) {
  return (
    // Redesign (2026-12-14): like the template cards on /templates, the
    // picture sits in a pale blue well inside a rounder card.
    <article className="flex flex-col gap-5 rounded-4xl border border-line bg-panel p-4 shadow-[0_18px_50px_-34px_rgb(11_60_255/0.35)] sm:p-5">
      <div className="rounded-3xl bg-band p-3 sm:p-4">
        <WebsiteThumbnail website={website} />
      </div>

      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="font-display text-xl font-extrabold tracking-tight">{website.name}</h2>
        <div className="flex flex-wrap gap-2">
          {/* The free practice website every new account gets (Milestone 3.3). */}
          {website.isPractice && <Badge tone="info">Practice</Badge>}
          {website.hidden && <Badge>Hidden</Badge>}
          <WebsiteStatusBadge website={website} />
        </div>
      </div>

      {/* <dl> is a "description list": pairs of a label (<dt>) and its value (<dd>). */}
      <dl className="grid gap-2 rounded-2xl bg-raised/60 p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-fg-muted">Template</dt>
          <dd>{template ? template.name : "Unknown template"}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-fg-muted">Address</dt>
          <dd className="text-right break-all">{website.customDomain ?? website.address}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-fg-muted">Last edited</dt>
          <dd>{formatTimeAgo(website.updatedAt)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-fg-muted">Last published</dt>
          <dd>{website.publishedAt ? formatDate(website.publishedAt) : "Not published yet"}</dd>
        </div>
      </dl>

      {/* mt-auto pushes the buttons to the bottom, so cards in a row line up. */}
      <div className="mt-auto flex flex-wrap gap-3">
        <Button href={editHref(website)}>Edit website</Button>
        <Button href={previewHref(website)} variant="secondary">
          Preview
        </Button>
        {onToggleHidden && (
          // ml-auto puts it on the right, apart from the main actions.
          <span className="ml-auto">
            <Button
              variant="ghost"
              disabled={hideBusy}
              onClick={() => onToggleHidden(!website.hidden)}
              aria-label={`${website.hidden ? "Unhide" : "Hide"} ${website.name}`}
            >
              {website.hidden ? <Eye aria-hidden="true" className="size-5" /> : <EyeOff aria-hidden="true" className="size-5" />}
              {website.hidden ? "Unhide" : "Hide"}
            </Button>
          </span>
        )}
      </div>
    </article>
  );
}
