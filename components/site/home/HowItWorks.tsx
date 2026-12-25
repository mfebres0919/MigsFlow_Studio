import Eyebrow from "@/components/site/Eyebrow";
import TryIt from "@/components/site/home/TryIt";

// "How it works" on the new homepage (Miguelle, 2026-12-24): one large card
// in the MigsFlow gradient that almost reaches the edges of the screen. It
// should prove the hero's promise: someone with a small budget and no tech
// experience can really do this. So instead of describing the three steps,
// visitors do them, on a real template (TryIt.tsx, the only part that runs
// in the browser).
//
// The hero's "See how it works" glides here. "-scroll-mt-16" lets it stop with
// the blue card filling the screen, so the steps are in view.
//
// No prices here on purpose: Miguelle will decide the pricing later.

export default function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="-scroll-mt-16 px-2 sm:px-4">
      <div data-reveal="card" className="how-card rounded-2xl text-white">
        <div className="mx-auto max-w-page px-3 py-14 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>How it works</Eyebrow>
            <h2 id="how-title" data-reveal="words" className="mt-4 font-heading text-title text-balance">
              <span className="font-normal">If you can fill out a form, you can</span> build{" "}
              {/* The logo's italic, like "day one" in the hero (Miguelle, 2026-12-24). */}
              <em className="font-accent text-[1.14em] leading-none font-normal tracking-[-0.02em]">your</em> website
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lead text-white/90">
              Don&rsquo;t take our word for it. Try the three steps right here.
            </p>
          </div>
          <TryIt />
        </div>
      </div>
    </section>
  );
}
