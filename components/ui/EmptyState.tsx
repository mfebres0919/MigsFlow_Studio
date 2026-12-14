import type { LucideIcon } from "lucide-react";

// Shown when a page or list has nothing in it yet. It says what belongs here
// and, when there is one, offers the next step.

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
};

// "icon: Icon" renames the prop so it can be used as a tag: <Icon />.
export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-panel border border-dashed border-line-strong bg-panel/60 px-6 py-12 text-center">
      <span className="mx-auto grid shrink-0 place-items-center rounded-xl bg-accent text-white size-14 rounded-2xl">
        <Icon aria-hidden="true" className="size-7" />
      </span>
      <h2 className="mt-4 font-display text-xl font-extrabold tracking-tight">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-fg-muted">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
