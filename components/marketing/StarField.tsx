// Small stars behind the homepage hero, like migsflow.com's (brought back
// by Miguelle, 2026-11-29, "twinkle a little bit, but not too much").
// Each star is an empty <span>; app/globals.css ("Stars") places and styles
// them. Blue sparkles in light mode, soft white in dark mode.
//
// Accessibility: the twinkle is gentle and stops by itself after about four
// seconds, then the stars stay still. (WCAG 2.2.2: anything that blinks on
// its own for more than five seconds needs a pause button.) With "reduce
// motion" on, they never move. Pure decoration, so screen readers skip it.

const STARS = 14;

export default function StarField() {
  return (
    <div aria-hidden="true" className="star-field">
      {Array.from({ length: STARS }, (_, index) => (
        <span key={index} className="star" />
      ))}
    </div>
  );
}
