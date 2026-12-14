import { CircleCheck, PenLine, Rocket } from "lucide-react";
import Button from "@/components/ui/Button";
import { editHref } from "@/lib/website-status";
import type { Website } from "@/lib/types";

// The one thing the customer should probably do next, worked out from their
// websites. It is the loudest element on the Overview on purpose: a business
// owner should not have to read a dashboard to know what needs attention.

export default function NextStep({ websites }: { websites: Website[] }) {
  // find() returns the first match, or undefined when there is none.
  const waiting = websites.find((site) => site.status === "published" && site.hasUnpublishedChanges);
  const draft = websites.find((site) => site.status === "draft");

  let icon = CircleCheck;
  let title = "Everything is published";
  let text = "Your live websites match your latest edits. Nothing needs your attention.";
  let action: React.ReactNode = null;

  if (waiting) {
    icon = Rocket;
    title = `${waiting.name} has changes that are not live yet`;
    text = "Visitors still see the last version you published. Publish when you are happy with your edits.";
    action = <Button href="/dashboard/publishing" variant="light">
        Review and publish
      </Button>;
  } else if (draft) {
    icon = PenLine;
    title = `${draft.name} is still a draft`;
    text = "Nobody can see it yet. Finish your edits, then publish it.";
    action = <Button href={editHref(draft)} variant="light">
        Continue editing
      </Button>;
  }

  const Icon = icon;

  return (
    // The brand-blue banner (2026-12-14 redesign), like the blue panels on
    // the public pages. White text on #0b3cff passes 4.5:1.
    <section
      aria-labelledby="next-step-title"
      className="blue-panel relative overflow-hidden rounded-panel p-5 text-white shadow-[0_24px_60px_-30px_rgb(11_60_255/0.7)] sm:p-7"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-16 size-48 rounded-full border-[18px] border-white/10"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div className="flex max-w-2xl items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/15">
            <Icon aria-hidden="true" className="size-6 text-white" />
          </span>
          <div>
            <h2 id="next-step-title" className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
              {title}
            </h2>
            <p className="mt-1 text-white/90">{text}</p>
          </div>
        </div>
        {action}
      </div>
    </section>
  );
}
