import { CloudUpload, Globe, PanelsTopLeft, PenLine, type LucideIcon } from "lucide-react";
import type { Website } from "@/lib/types";

// A row of four counts across the top of the Overview (2026-12-14 redesign,
// after the stat cards in Miguelle's dashboard examples). Every number is
// counted from the customer's own websites, never made up.

type Stat = { label: string; value: number; icon: LucideIcon; hint: string };

export default function WebsiteStats({ websites }: { websites: Website[] }) {
  const live = websites.filter((site) => site.status === "published");
  const stats: Stat[] = [
    { label: "Websites", value: websites.length, icon: PanelsTopLeft, hint: "In your account" },
    { label: "Live", value: live.length, icon: Globe, hint: "Visitors can see these" },
    {
      label: "Drafts",
      value: websites.filter((site) => site.status === "draft").length,
      icon: PenLine,
      hint: "Not published yet",
    },
    {
      label: "Waiting to publish",
      value: live.filter((site) => site.hasUnpublishedChanges).length,
      icon: CloudUpload,
      hint: "Edits not live yet",
    },
  ];

  return (
    <section aria-labelledby="stats-title">
      <h2 id="stats-title" className="sr-only">
        Your websites at a glance
      </h2>
      {/* Two across on phones, four from 1024px. The first card is the blue one. */}
      <ul role="list" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {stats.map(({ label, value, icon: Icon, hint }, index) => {
          const featured = index === 0;
          return (
            <li
              key={label}
              className={
                featured
                  ? "blue-panel rounded-3xl p-4 text-white shadow-[0_18px_44px_-24px_rgb(11_60_255/0.8)] sm:p-5"
                  : "rounded-3xl border border-line bg-panel p-4 shadow-[0_18px_50px_-34px_rgb(11_60_255/0.35)] sm:p-5"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <span className={featured ? "text-sm font-semibold text-white/90" : "text-sm font-semibold text-fg-muted"}>
                  {label}
                </span>
                <span
                  className={
                    featured
                      ? "grid size-9 shrink-0 place-items-center rounded-xl bg-white/15 text-white"
                      : "grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-white"
                  }
                >
                  <Icon aria-hidden="true" className="size-4.5" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{value}</p>
              <p className={featured ? "mt-1 text-xs text-white/90" : "mt-1 text-xs text-fg-muted"}>{hint}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
