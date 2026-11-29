import StarField from "@/components/marketing/StarField";

// The top section of a public page (the template marketplace and each
// industry page): a small tag, the page's <h1>, a line of text, and
// optionally something beside it (the marketplace shows real templates there).
//
// Same look as the homepage and Pricing heroes (Miguelle, 2026-11-29): a
// rounded panel with a soft blue glow round the edges, a few stars that
// twinkle briefly, and a bottom that fades into the page so there is no
// hard line before the next section. (It used to be a full-width band with
// flowing lines and a border underneath.)

type PageHeroProps = {
  title: string;
  text: string;
  /** The small tag above the title, e.g. "Templates". */
  eyebrow?: string;
  /** Buttons or a short list, shown under the text. */
  children?: React.ReactNode;
  /** Something to show on the right on wide screens. */
  aside?: React.ReactNode;
  /** Center the heading and text. Ignored when there is an aside. */
  centered?: boolean;
};

export default function PageHero({ title, text, eyebrow, children, aside, centered = false }: PageHeroProps) {
  const center = centered && !aside;
  return (
    <div className="px-3 sm:px-4">
      <section className="hero-panel relative isolate overflow-clip rounded-t-4xl border-x border-t border-line pt-12 pb-20 text-fg mask-[linear-gradient(to_bottom,black_75%,transparent)] sm:pt-16 sm:pb-24">
        <StarField />
        <div
          className={`mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 ${aside ? "lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]" : ""}`}
        >
          <div className={`motion-safe:animate-rise ${center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}`}>
            {eyebrow && (
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-panel/85 px-3.5 py-1.5 text-sm font-medium text-fg-muted shadow-sm">
                <span aria-hidden="true" className="size-2 rounded-full bg-signal" />
                {eyebrow}
              </p>
            )}
            <h1 className="font-display text-[2.35rem] leading-[1.15] font-medium tracking-tight text-balance sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            <p className={`mt-5 max-w-xl text-lg ${center ? "mx-auto" : ""} text-fg-muted sm:text-xl`}>{text}</p>
            {children}
          </div>
          {aside}
        </div>
      </section>
    </div>
  );
}
