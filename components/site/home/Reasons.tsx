// Three reasons under the hero's picture, as nothing but large type (Miguelle,
// 2026-12-24). A strip with icons and then a moving band came before; the
// band's icons and slanted strokes together were too much. So: no icons, no
// strokes, nothing that keeps moving, just space.
//
// The only touch is a thin line above each one. It draws itself from left to
// right, one after another, the first time it is on screen (data-draw in
// components/motion/ScrollMotion.tsx and ".reason-line" in app/globals.css).
//
// Only things Studio really does. No made-up numbers or ratings.

const reasons = [
  { light: "No code", bold: "needed", wait: "" },
  { light: "See it", bold: "as you type", wait: "delay-200" },
  { light: "Right on", bold: "phones too", wait: "delay-400" },
];

export default function Reasons() {
  return (
    <ul role="list" aria-label="Why Studio" className="mx-auto mt-12 grid max-w-5xl text-left sm:mt-20 sm:grid-cols-3 sm:gap-8 lg:gap-14">
      {reasons.map(({ light, bold, wait }) => (
        <li key={bold} data-draw className="relative border-t border-line py-4 font-heading text-[1.5rem] leading-tight tracking-tight sm:pt-6 sm:pb-0 lg:text-[2.25rem]">
          <span aria-hidden="true" className={`reason-line bg-brand-gradient absolute inset-x-0 -top-px h-0.5 origin-left ${wait}`} />
          <span className="sm:block">{light}</span> <strong className="font-bold sm:block">{bold}</strong>
        </li>
      ))}
    </ul>
  );
}
