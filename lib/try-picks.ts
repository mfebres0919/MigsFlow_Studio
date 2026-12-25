import type { SiteContent } from "@/templates/types";

// What a visitor chose in the homepage's "How it works" demo: a design, a
// business name, a headline and a color. The demo uses this to change the
// website on screen, and Studio uses it again after they create an account,
// so their practice website opens the way they left it (Miguelle, 2026-12-24).
//
// The choices wait in this browser's own storage (localStorage) between the
// homepage and the editor. They are never sent anywhere before that, they
// count for one day, and they are removed once used.

export type TryPicks = {
  templateId: string;
  /** Empty = keep the template's own. */
  name: string;
  headline: string;
  /** The template's own color fields, e.g. { accent: "#38bdf8" }. */
  brand: Record<string, string>;
};

const KEY = "migsflow-studio:try-picks";
const ONE_DAY = 24 * 60 * 60 * 1000;
export const NAME_LIMIT = 24;
export const HEADLINE_LIMIT = 44;

// How each template splits its big headline into parts with different looks.
const headlineParts: Record<string, (words: string[]) => Record<string, string>> = {
  // Bold words, then one highlighted word, then light words. The longest word
  // gets the highlight, so it never lands on "that" or "for".
  "cleaning-clearline": (words) => {
    const mark = words.reduce((best, word, index) => (word.length > words[best].length ? index : best), 0);
    return {
      headingBold: words.slice(0, mark).join(" "),
      headingMark: words[mark],
      headingLight: words.slice(mark + 1).join(" "),
    };
  },
  // first line, then a colored second line
  "cleaning-brighthaven": (words) => {
    const half = Math.ceil(words.length / 2);
    return { heading: words.slice(0, half).join(" "), headingAccent: words.slice(half).join(" ") };
  },
};

/**
 * A template's content with the visitor's choices put in.
 * @param names the business names used in that content, longest first; the visitor's name takes their place.
 */
export function applyPicks(content: SiteContent, picks: TryPicks, names: string[]): SiteContent {
  let words = JSON.stringify(content);
  const name = picks.name.trim();
  if (name) {
    // JSON.stringify(...).slice(1, -1) keeps quotes and slashes they typed harmless.
    const safe = JSON.stringify(name).slice(1, -1);
    for (const old of names) words = words.replaceAll(old, () => safe);
  }
  const next = JSON.parse(words) as SiteContent;
  next.site.brand = { ...next.site.brand, ...picks.brand };
  const headline = picks.headline.trim().split(/\s+/).filter(Boolean);
  const split = headlineParts[picks.templateId];
  if (headline.length && split) next.pages.home.hero = { ...next.pages.home.hero, ...split(headline) };
  return next;
}

/** Reads saved choices back, and refuses anything that doesn't look right. */
export function parsePicks(saved: string | null, templateId: string, now: number): TryPicks | null {
  try {
    const data = JSON.parse(saved ?? "null") as (Partial<TryPicks> & { savedAt?: number }) | null;
    if (!data || data.templateId !== templateId || typeof data.savedAt !== "number" || now - data.savedAt > ONE_DAY) return null;
    if (typeof data.name !== "string" || typeof data.headline !== "string" || typeof data.brand !== "object" || !data.brand) return null;
    const colors = Object.entries(data.brand).filter(([key, value]) => /^[a-z]+$/i.test(key) && /^#[0-9a-f]{6}$/i.test(String(value)));
    return {
      templateId,
      name: data.name.slice(0, NAME_LIMIT),
      headline: data.headline.slice(0, HEADLINE_LIMIT),
      brand: Object.fromEntries(colors),
    };
  } catch {
    return null;
  }
}

// Browser storage can be switched off; then the choices just aren't remembered.
export function savePicks(picks: TryPicks) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...picks, savedAt: Date.now() }));
  } catch {}
}

export function readPicks(templateId: string): TryPicks | null {
  try {
    return parsePicks(localStorage.getItem(KEY), templateId, Date.now());
  } catch {
    return null;
  }
}

export function clearPicks() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}
