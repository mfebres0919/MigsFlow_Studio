import localFont from "next/font/local";

// Plus Jakarta Sans: the heading font of the new public look (Miguelle,
// 2026-12-24; Orbitron was tried for headings the same day and dropped).
// The files sit beside this one and are served from our own site, like
// Poppins and Orbitron in app/layout.tsx.
//
// It lives in its own file, not in the root layout, so only the pages that
// use it download it: the dashboard never does. A page turns it on by putting
// `jakarta.variable` on its outer element; the "font-heading" class
// (app/globals.css) then uses it.
export const jakarta = localFont({
  src: [
    // 400 is for the quiet words in a headline, between the bold ones (Miguelle, 2026-12-24).
    { path: "./plus-jakarta-sans-v12-latin-regular.woff2", weight: "400", style: "normal" },
    { path: "./plus-jakarta-sans-v12-latin-600.woff2", weight: "600", style: "normal" },
    { path: "./plus-jakarta-sans-v12-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-jakarta",
  fallback: ["Arial", "sans-serif"],
});

// Tinos Italic: the lettering of "migs" in the MigsFlow logo, for a word or
// two in a headline ("day one"; Miguelle, 2026-12-24). The logo's own letters
// are a Times italic; Tinos is the free font drawn to match Times New Roman
// (Apache license). Turned on like jakarta, with `logoItalic.variable`; the
// class is "font-accent" (app/globals.css), used together with "italic".
export const logoItalic = localFont({
  src: [{ path: "./tinos-v26-latin-italic.woff2", weight: "400", style: "italic" }],
  variable: "--font-tinos",
  fallback: ["Times New Roman", "serif"],
});
