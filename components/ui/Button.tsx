import Link from "next/link";

// One button for the whole app. Pages choose a "variant" (how loud it is) and
// the classes stay in here, so every button looks and behaves the same.
// In the plain CSS version this was a .btn class with .btn--primary modifiers.

type Variant = "primary" | "secondary" | "ghost" | "danger" | "light";
type Size = "md" | "sm";

// The props (inputs) this component accepts. The "?" marks one as optional.
// "& React.ComponentProps<'button'>" adds everything a normal <button> takes
// (type, disabled, onClick …) without listing each one.
type ButtonProps = {
  variant?: Variant;
  size?: Size;
  /**
   * "site" is the new public look (Miguelle, 2026-12-24); see siteVariants
   * below. Left out, the button looks as it always has, so the dashboard and
   * the older pages don't change.
   */
  look?: "classic" | "site";
  /** Give an address and it becomes a link that looks like a button. */
  href?: string;
} & React.ComponentProps<"button">;

// Tailwind finds classes by reading files as text, so each class is written
// out in full here. Building names in pieces (`bg-${color}`) would not work.
// Redesign (Miguelle, 2026-12-14): full pills. The main button is the brand
// blue with white text (6.8:1); Miguelle didn't like the cyan with black
// text. "light" is a white button for use ON a blue panel.
const variants: Record<Variant, string> = {
  primary:
    "bg-accent font-semibold text-white shadow-[0_10px_28px_-12px_rgb(11_60_255/0.7)] hover:-translate-y-0.5 hover:bg-accent-hover motion-reduce:hover:translate-y-0",
  secondary: "border border-line-strong font-semibold text-fg hover:border-accent hover:bg-raised",
  ghost: "font-medium text-fg-muted hover:bg-raised hover:text-fg",
  danger: "border border-danger font-semibold text-danger hover:bg-danger hover:text-ink",
  light: "bg-white font-semibold text-[#0b1020] shadow-[0_10px_28px_-12px_rgb(0_0_0/0.4)] hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
};

// THE NEW PUBLIC LOOK (Miguelle, 2026-12-24).
// - 10px corners, not pills ("rounded-control"; app/globals.css sets it to
//   10px inside "page-white").
// - On hover or keyboard focus the new color rises from the bottom to the
//   top, slowly, the way migsflow.com's buttons do. How: "after:" draws an
//   extra layer behind the words, squashed flat against the bottom edge
//   (scale-y-0), and hovering stretches it to full height (scale-y-100).
//   Only that layer's "transform" animates, which stays smooth.
// - The main button is MigsFlow's blue gradient with white text (4.8:1 at
//   its lightest end); it fills with a deep navy blue (13.6:1).
const siteBase =
  "relative isolate overflow-hidden rounded-control font-semibold transition-colors duration-700 ease-in-out " +
  "after:absolute after:inset-0 after:-z-10 after:origin-bottom after:scale-y-0 after:transition-transform after:duration-700 after:ease-in-out " +
  "hover:after:scale-y-100 focus-visible:after:scale-y-100 motion-reduce:after:transition-none motion-reduce:transition-none";

// (The fill layers spell the gradient out, because "bg-brand-gradient" is a
// plain CSS class and can't take the "after:" prefix.)
const siteVariants: Record<Variant, string> = {
  primary: "bg-brand-gradient text-white after:bg-[#08218f]",
  secondary: "border border-line-strong text-fg after:bg-linear-to-r after:from-[#0077c2] after:to-[#0b3cff] hover:border-accent hover:text-white focus-visible:text-white",
  ghost: "text-fg after:bg-accent-soft hover:text-accent",
  danger: "border border-danger text-danger after:bg-danger hover:text-white focus-visible:text-white",
  light: "bg-white text-[#0b1020] after:bg-linear-to-r after:from-[#0077c2] after:to-[#0b3cff] hover:text-white focus-visible:text-white",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-6 text-base", // 44px tall: a comfortable tap target
  sm: "h-9 px-3.5 text-sm",
};

export default function Button({
  variant = "primary",
  size = "md",
  look = "classic",
  href,
  children,
  ...buttonProps
}: ButtonProps) {
  const lookClasses =
    look === "site"
      ? `${siteBase} ${siteVariants[variant]}`
      : `rounded-full transition-[background-color,border-color,color,translate] disabled:hover:translate-y-0 ${variants[variant]}`;
  const className = `inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50 ${lookClasses} ${sizes[size]}`;

  // A button DOES something on the page; a link GOES somewhere. Same look,
  // different element, so keyboards and screen readers treat each correctly.
  if (href) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={className} {...buttonProps}>
      {children}
    </button>
  );
}
