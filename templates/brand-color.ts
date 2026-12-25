// A website's main color, for its thumbnail on the dashboard. Claude's own
// templates keep it in site.brand.color; Miguelle's HTML templates call it
// site.brand.primary (Bright Haven) or site.brand.accent (Clearline, one color).
export function brandColorOf(content: unknown, fallback = "#0b3cff"): string {
  const brand = (content as { site?: { brand?: { color?: unknown; primary?: unknown; accent?: unknown } } } | null)?.site?.brand;
  const color = brand?.color ?? brand?.primary ?? brand?.accent;
  return typeof color === "string" ? color : fallback;
}
