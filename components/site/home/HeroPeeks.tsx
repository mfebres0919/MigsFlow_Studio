import Image from "next/image";
import type { ShowcaseItem } from "@/components/site/home/Hero";

// The two other websites peeking out from behind the hero's big picture, one
// on each side and cut off by the edges of the screen (Miguelle, 2026-12-24).
// Plain screenshots, no drawn devices. They always show the two trades that
// are NOT chosen, so they trade places as the tabs are pressed. Clicking one
// brings it to the front, the same as pressing its tab.
//
// - From 768px up. On phones the big picture needs the whole width.
// - They are a shortcut for the mouse only: the tabs already do the same job
//   for keyboards and screen readers, so both skip these.
// - Where they sit: ".showcase-peek" in app/globals.css. They slide out a
//   little from behind the picture as the page scrolls (data-scrub="untuck",
//   components/motion/ScrollMotion.tsx).

type HeroPeeksProps = {
  items: ShowcaseItem[];
  /** The number of the picture in front. */
  shown: number;
  /** False until the page has loaded, so these never slow down the first screen. */
  ready: boolean;
  onChoose: (index: number) => void;
};

export default function HeroPeeks({ items, shown, ready, onChoose }: HeroPeeksProps) {
  if (!ready) return null;
  const sides = [
    { side: "left", index: (shown + items.length - 1) % items.length },
    { side: "right", index: (shown + 1) % items.length },
  ];

  return sides.map(({ side, index: current }) => (
    <div key={side} data-side={side} className="showcase-peek hidden md:block">
      <div data-scrub="untuck" data-from={side}>
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => onChoose(current)}
          className="showcase-frame relative block aspect-[16/10] w-full overflow-hidden rounded-panel bg-soft"
        >
          {/* All the pictures are stacked here. The current one fades in on
              top, and only then does the old one go, so it never blinks. */}
          {items.map((item, index) => (
            <Image
              key={item.id}
              src={item.src}
              alt=""
              fill
              sizes="(min-width: 768px) 800px, 1px"
              className={`object-cover object-top transition-opacity motion-reduce:transition-none ${
                index === current ? "z-10 opacity-100 duration-700" : "opacity-0 delay-700 duration-0"
              }`}
            />
          ))}
        </button>
      </div>
    </div>
  ));
}
