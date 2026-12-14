import type { LucideIcon } from "lucide-react";

// A panel that groups related content. Title, icon and action are optional.

type CardProps = {
  title?: string;
  description?: string;
  /** A blue icon tile beside the title (2026-12-14 redesign). */
  icon?: LucideIcon;
  /** Something for the top-right corner, usually a small Button. */
  action?: React.ReactNode;
  children: React.ReactNode;
};

export default function Card({ title, description, icon: Icon, action, children }: CardProps) {
  return (
    // min-w-0 lets the card shrink on a narrow screen even when it holds a wide
    // table (the table then scrolls inside the card instead of widening the page).
    // Redesign (2026-12-14): rounder, a soft brand shadow, Orbitron titles.
    <section className="min-w-0 rounded-panel border border-line bg-panel p-5 shadow-[0_18px_50px_-34px_rgb(11_60_255/0.35)] sm:p-6">
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            {Icon && (
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-white shadow-[0_10px_24px_-12px_rgb(11_60_255/0.8)]">
                <Icon aria-hidden="true" className="size-5" />
              </span>
            )}
            <div className="min-w-0">
              {title && <h2 className="font-display text-lg font-extrabold tracking-tight">{title}</h2>}
              {description && <p className="mt-1 max-w-prose text-sm text-fg-muted">{description}</p>}
            </div>
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
