import Image from "next/image";
import mark from "@/public/images/brand/migsflow-mark.svg";
import HeroRings from "@/components/marketing/HeroRings";

// The shared look of the Log in and Create account pages: one card in the
// middle of the screen, over the same still rings and glow as the landing page.

type AuthLayoutProps = {
  title: string;
  text: string;
  children: React.ReactNode;
  /** The line under the card, e.g. "New here? Create an account". */
  footer: React.ReactNode;
  /** A wider card, so two short fields can sit side by side (Create account). */
  wide?: boolean;
};

export default function AuthLayout({ title, text, children, footer, wide = false }: AuthLayoutProps) {
  return (
    <section
      aria-labelledby="auth-title"
      className="relative isolate overflow-clip px-4 py-10 sm:py-14"
    >
      <HeroRings />

      <div className={`relative mx-auto w-full ${wide ? "max-w-lg" : "max-w-md"}`}>
        <div className="tint-card rounded-3xl border border-signal/25 p-6 sm:p-8">
          <div className="grid justify-items-center text-center">
            <Image src={mark} alt="" width={40} height={40} />
            <h1 id="auth-title" className="mt-4 font-display text-3xl font-medium tracking-tight">
              {title}
            </h1>
            <p className="mt-2 text-fg-muted">{text}</p>
          </div>
          <div className="mt-6">{children}</div>
        </div>

        {/* A <div>, not a <p>: the /verify page puts a small form (Sign out) here. */}
        <div className="mt-5 text-center text-fg-muted">{footer}</div>
      </div>
    </section>
  );
}
