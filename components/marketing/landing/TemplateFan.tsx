import Image from "next/image";
import Link from "next/link";

// A fan of five tilted template cards under the homepage hero's words
// (Miguelle 2026-11-29, after a portfolio hero with a fan of project cards).
// Each card is a real template's home page and opens that template's page.
//
// Still, not moving: the only motion is a small lift when a card is
// pointed at or focused, and none at all with "reduce motion" on
// (no looping decoration, Miguelle 2026-11-28).

export type FanCard = { id: string; name: string; industry: string; image: string };

// Where each card sits, left to right. The tilt and position go on an outer
// box and the hover lift on the inner link, so the two don't overwrite each
// other. On phones only the middle three show, closer together.
// (Tailwind needs every class written out in full, so they're listed here.)
const spots = [
  "hidden sm:block -translate-x-[205%] translate-y-16 -rotate-[14deg] z-10",
  "-translate-x-[118%] sm:-translate-x-[150%] translate-y-6 sm:translate-y-5 -rotate-[9deg] sm:-rotate-[7deg] z-20",
  "-translate-x-1/2 z-30 sm:scale-105",
  "translate-x-[18%] sm:translate-x-[50%] translate-y-6 sm:translate-y-5 rotate-[9deg] sm:rotate-[7deg] z-20",
  "hidden sm:block translate-x-[105%] translate-y-16 rotate-[14deg] z-10",
];

export default function TemplateFan({ cards }: { cards: FanCard[] }) {
  return (
    // A list of links: screen readers hear "5 items" and each template's name.
    // The bottom edge fades into the panel, like the example.
    <ul
      role="list"
      className="relative mx-auto h-72 w-full max-w-5xl mask-[linear-gradient(to_bottom,black_72%,transparent)] sm:h-104"
    >
      {cards.slice(0, spots.length).map((card, index) => (
        <li key={card.id} className={`absolute top-4 left-1/2 w-40 sm:w-56 ${spots[index]}`}>
          <Link
            href={`/templates/${card.id}`}
            className="group block rounded-3xl border border-line bg-panel p-2 shadow-2xl shadow-accent/15 transition-transform duration-300 hover:-translate-y-3 focus-visible:-translate-y-3 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:shadow-black/40"
          >
            {/* The label, like the example's "Tendwell · 2027": one line on the
                card's own strip, so it never covers the template's picture. */}
            <span className="block truncate px-2 pt-1 pb-2 text-xs font-semibold sm:text-sm">
              {card.name}
              <span className="hidden font-normal text-fg-muted sm:inline"> · {card.industry}</span>
            </span>
            <span className="relative block aspect-[480/664] overflow-hidden rounded-2xl border border-line">
              <Image
                src={card.image}
                alt=""
                fill
                // The middle card is the first thing people see: load it first.
                preload={index === 2}
                sizes="(min-width: 640px) 240px, 170px"
                className="object-cover object-top"
              />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
