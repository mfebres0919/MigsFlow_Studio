import Link from "next/link";
import { Globe, Images, PanelsTopLeft, type LucideIcon } from "lucide-react";

// Shortcuts to the things a customer does most, as a row of three tiles.

type QuickAction = {
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
};

const actions: QuickAction[] = [
  { href: "/dashboard/websites", label: "Edit a website", hint: "Change your text, photos and colors", icon: PanelsTopLeft },
  { href: "/dashboard/media", label: "Upload images", hint: "Add your logo and photos", icon: Images },
  { href: "/dashboard/domains", label: "Connect a domain", hint: "Use your own web address", icon: Globe },
];

export default function QuickActions() {
  return (
    // One column on phones, three across from 640px.
    <ul role="list" className="grid gap-3 sm:grid-cols-3">
      {actions.map(({ href, label, hint, icon: Icon }) => (
        <li key={href} className="grid">
          <Link
            href={href}
            className="group flex gap-3 rounded-2xl border border-line bg-raised/40 p-4 transition-colors hover:border-accent hover:bg-accent hover:text-white sm:flex-col"
          >
            {/* Blue icon tile; it flips to white when the tile turns blue. */}
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-white transition-colors group-hover:bg-white group-hover:text-accent">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <span>
              <span className="block font-semibold">{label}</span>
              <span className="mt-0.5 block text-sm text-fg-muted group-hover:text-white/90">{hint}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
