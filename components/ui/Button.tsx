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

const sizes: Record<Size, string> = {
  md: "h-11 px-6 text-base", // 44px tall: a comfortable tap target
  sm: "h-9 px-3.5 text-sm",
};

export default function Button({
  variant = "primary",
  size = "md",
  href,
  children,
  ...buttonProps
}: ButtonProps) {
  const className = `inline-flex items-center justify-center gap-2 rounded-full transition-[background-color,border-color,color,translate] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${variants[variant]} ${sizes[size]}`;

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
