// A little drawing that floats beside a section's words, for personality
// (Miguelle, 2026-12-24: something relevant, not sparkles): laptops in the
// hero, the templates and the ending, speech bubbles in the FAQ, and a waving
// hand where Miguelle introduces themselves. The two slanted strokes in them are
// MigsFlow's "flow mark".
//
// How it moves, from the outside in:
// - data-scrub="drift": slides a little as the page scrolls;
// - data-float: leans a little toward the mouse, more or less by its number
//   (both in components/motion/ScrollMotion.tsx);
// - ".float-bob" (app/globals.css): pops in, then bobs for under five
//   seconds, the first time it comes on screen. After that it only moves when the visitor
//   does, so no pause button is needed;
// - the hand also waves (".hand-wave"): three times when it arrives, and again
//   when the mouse rests on the "group" around it.
// Still for visitors who asked for reduced motion. Decoration only, so
// screen readers skip it (its parent is aria-hidden).

// Each drawing gets the gradient to paint with. All fit a 64 x 46 box, except
// the hand (see "boxes" below).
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
  // an open hand waving hello, with two little lines of movement
  hand: (paint: string) => (
    <>
      <g className="hand-wave" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 14V6a2 2 0 0 1 4 0V4a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v2a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L6 14Z" fill="#fff" stroke={paint} />
        <path d="M10 6v4.5M14 6v4M18 8v3" stroke={paint} />
        <path d="m11.8 18.3 1.5-4.2M14.9 18.3l1.5-4.2" stroke={paint} />
      </g>
      <path d="M21.3.8c1.7.500 3 1.7 3.6 3.4M.3 7.3c-.5 1.7-.3 3.4.6 4.9" stroke={paint} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
};

/** The size of each drawing's paper: left, top, width, height. */
const boxes: Record<keyof typeof drawings, [number, number, number, number]> = {
  laptop: [0, 0, 64, 46],
  question: [0, 0, 64, 46],
  answer: [0, 0, 64, 46],
  hand: [-2, -2, 29, 27],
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
  const [left, top, width, height] = boxes[drawing];
  return (
    <div className={`absolute ${className}`}>
      <div data-scrub="drift" data-speed={speed}>
        <div data-float={float}>
          <svg viewBox={`${left} ${top} ${width} ${height}`} fill="none" className={`float-bob block h-auto w-full overflow-visible drop-shadow-[0_10px_14px_rgb(11_60_255/0.22)] ${wait}`}>
            <defs>
              <linearGradient id={id} x1={left} y1={top} x2={left + width} y2={top + height} gradientUnits="userSpaceOnUse">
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
