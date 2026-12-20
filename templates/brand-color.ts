// A website's main color, for its thumbnail on the dashboard. Claude's own
// templates keep it in site.brand.color; Miguelle's HTML templates have a
// few colors and call the main one site.brand.primary (Bright Haven).
export function brandColorOf(content: unknown, fallback = "#0b3cff"): string {
  const brand = (content as { site?: { brand?: { color?: unknown; primary?: unknown } } } | null)?.site?.brand;
  const color = brand?.color ?? brand?.primary;
  return typeof color === "string" ? color : fallback;
}
