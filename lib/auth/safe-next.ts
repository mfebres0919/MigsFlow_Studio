/**
 * Where to send someone after they sign in, taken from "?next=…" in the address.
 *
 * Only an address inside Studio's dashboard is accepted. Anything else
 * ("https://evil.example", "//evil.example", "/\evil.example") falls back to
 * the dashboard. Without this check, a fake link could sign someone in on
 * the real Studio and then send them to a look-alike site (an "open redirect").
 */
export function safeNext(next: string | null | undefined): string {
  if (!next) return "/dashboard";
  if (!next.startsWith("/dashboard")) return "/dashboard";
  if (next.includes("//") || next.includes("\\")) return "/dashboard";
  return next;
}
