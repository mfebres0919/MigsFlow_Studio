// The heading at the top of each landing page section: a small label above,
// the title in Orbitron, and an optional line of text. Every section uses
// it, so they all line up the same way.
//
// 2026-12-14 (Miguelle, "make it more bold"): titles use Orbitron 800.
// tone="blue" is for the solid brand-blue panel: white words, a cyan dot.

type SectionHeadingProps = {
  /** The id the section's aria-labelledby points to. */
  id: string;
  /** The small word above the title, e.g. "How it works". */
  eyebrow: string;
  title: React.ReactNode;
  text?: string;
  /** Centered (default) or left-aligned. */
  align?: "center" | "left";
  /** "blue" when the section sits on the brand-blue panel. */
  tone?: "default" | "blue";
};

export default function SectionHeading({ id, eyebrow, title, text, align = "center", tone = "default" }: SectionHeadingProps) {
  const centered = align === "center";
  const onBlue = tone === "blue";
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p
        className={`inline-flex items-center gap-2 text-sm font-semibold tracking-[0.16em] uppercase ${
          onBlue ? "text-white" : "text-signal"
        }`}
      >
        <span aria-hidden="true" className={`size-2 rounded-full ${onBlue ? "bg-pop" : "bg-signal"}`} />
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`mt-3 font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-tight ${
          onBlue ? "text-white" : ""
        }`}
      >
        {title}
      </h2>
      {text && <p className={`mt-4 text-lg ${onBlue ? "text-white/90" : "text-fg-muted"}`}>{text}</p>}
    </div>
  );
}
