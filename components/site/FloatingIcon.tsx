// A little drawing that floats beside a section's words, for personality
// (Miguelle, 2026-12-24: something relevant, not sparkles): laptops in the
// hero, speech bubbles in the FAQ. The two slanted strokes in them are
// MigsFlow's "flow mark".
//
// How it moves, from the outside in:
// - data-scrub="drift": slides a little as the page scrolls;
// - data-float: leans a little toward the mouse, more or less by its number
//   (both in components/motion/ScrollMotion.tsx);
// - ".float-bob" (app/globals.css): pops in, then bobs for under five
//   seconds, the first time it comes on screen. After that it only moves when the visitor
//   does, so no pause button is needed.
// Still for visitors who asked for reduced motion. Decoration only, so
// screen readers skip it (its parent is aria-hidden).

// Each drawing gets the gradient to paint with. All fit a 64 x 46 box.
const drawings = {
  laptop: (paint: string) => (
    <>
        {/* the screen */}
        <rect x="9.5" y="2" width="45" height="32" rx="4.5" fill="#fff" stroke={paint} strokeWidth="3.5" />
        {/* the slanted strokes */}
        <path d="m27.5 24.5 4.5-13M34.5 24.5l4.5-13" stroke={paint} strokeWidth="3.5" strokeLinecap="round" />
        {/* the keyboard */}
        <path d="M2 38.5h60c0 3-2.2 5.5-5 5.5H7c-2.8 0-5-2.500-5-5.500Z" fill={paint} />
    </>
  ),
  // a speech bubble with a question mark
  question: (paint: string) => (
    <>
      <path d="M12 3h40a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H27l-9 8.500V35h-6a8 8 0 0 1-8-8V11a8 8 0 0 1 8-8Z" fill="#fff" stroke={paint} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M27 14.500a5.200 5.200 0 1 1 7.600 4.600c-1.800 1-2.600 1.900-2.600 3.700" stroke={paint} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="32" cy="28.500" r="2.200" fill={paint} />
    </>
  ),
  // the reply: a filled bubble, its tail on the other side, with the slanted strokes
  answer: (paint: string) => (
    <>
      <path d="M12 3h40a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8h-6v8.500L37 35H12a8 8 0 0 1-8-8V11a8 8 0 0 1 8-8Z" fill={paint} />
      <path d="m26.500 26 5-14M33.500 26l5-14" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
};

type FloatingIconProps = {
  /** A name used once per page; the drawing's colors need it. */
  id: string;
  drawing: keyof typeof drawings;
  /** Where it sits, its size and its tilt, e.g. "top-24 left-8 w-14 -rotate-12". */
  className: string;
  /** How strongly it follows the mouse. */
  float: string;
  /** How far it slides while scrolling (negative = the other way). */
  speed: string;
  /** The start of the pop and of the bob, e.g. "[animation-delay:1.4s,2s]". */
  wait: string;
};

export default function FloatingIcon({ id, drawing, className, float, speed, wait }: FloatingIconProps) {
  return (
    <div className={`absolute ${className}`}>
      <div data-scrub="drift" data-speed={speed}>
        <div data-float={float}>
          <svg viewBox="0 0 64 46" fill="none" className={`float-bob block h-auto w-full drop-shadow-[0_10px_14px_rgb(11_60_255/0.22)] ${wait}`}>
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="64" y2="46" gradientUnits="userSpaceOnUse">
                <stop stopColor="#18c9ff" />
                <stop offset="1" stopColor="#0b3cff" />
              </linearGradient>
            </defs>
            {drawings[drawing](`url(#${id})`)}
          </svg>
        </div>
      </div>
    </div>
  );
}
