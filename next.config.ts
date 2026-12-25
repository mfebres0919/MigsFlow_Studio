import type { NextConfig } from "next";

// Settings for Next.js itself.

// The Content Security Policy (Phase 3, Milestone 3.6): a list, sent with
// every page, of the only places the browser may load things from. If an
// attacker ever slipped a script tag into a page, the browser would refuse
// to load it from anywhere not on this list.
//
// Allowed:
//   - Studio's own site ('self') for everything.
//   - Supabase (this project's address only): data and sign-in. (Uploaded
//     pictures come from Studio's own /media/<id>, so they're 'self'.)
//   - Cloudflare's challenges.cloudflare.com: the Turnstile bot check on
//     Log in and Create account (its script and its small frame).
//   - Stripe's checkout.stripe.com, as a form's destination only: buying a
//     template sends the customer to Stripe's own payment page.
//
// Two looser settings, on purpose:
//   - 'unsafe-inline' scripts: Next.js puts small scripts in the page. The
//     stricter way ("nonces") would stop Studio's pages from being built
//     ahead of time, which Next.js's guide says costs speed and hosting.
//     React already escapes anything a customer types, so typed text can't
//     become a script; the list above still blocks scripts from elsewhere.
//   - 'unsafe-inline' styles: a few elements set their size as a style
//     (the editor's panel width, the tour's lit window).
// While developing, Next.js also needs 'unsafe-eval' for instant reloads.
const supabaseOrigin = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://example.supabase.co").origin;
const supabaseSocket = supabaseOrigin.replace(/^http/, "ws");
const developing = process.env.NODE_ENV === "development";
const turnstile = "https://challenges.cloudflare.com";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${turnstile}${developing ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self' blob:",
  `connect-src 'self' ${supabaseOrigin} ${supabaseSocket} ${turnstile}`,
  `frame-src 'self' ${turnstile}`,
  // Only Studio itself may show its pages in a frame (the editor's live preview).
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  // Forms post only to Studio, except "Continue to secure payment", which
  // goes on to Stripe's checkout page (Phase 4).
  "form-action 'self' https://checkout.stripe.com",
  // On Netlify (always https), anything asked for over http is fetched over
  // https. Not on a computer, where the site itself runs on plain http.
  // (Netlify sets CONTEXT while it builds the site.)
  ...(process.env.CONTEXT ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  // Both written by create-next-app: pages are prerendered as static HTML
  // wherever possible, and links start loading the next page early.
  cacheComponents: true,
  partialPrefetching: true,
  // Hides the round "N" badge Next.js shows in a corner while developing.
  // It sat on top of the editor's Save draft button. It never appears on a
  // built site; errors still show on screen while developing.
  devIndicators: false,
  // Do not announce which software runs the site.
  poweredByHeader: false,
  // The year the site was built, for the footer (see components/marketing/CurrentYear.tsx).
  env: { NEXT_PUBLIC_BUILD_YEAR: String(new Date().getFullYear()) },
  // The new pages were built at these draft addresses; old links still work.
  async redirects() {
    return [
      { source: "/home-draft", destination: "/", permanent: false },
      { source: "/templates-draft", destination: "/templates", permanent: false },
    ];
  },
  // Basic safety instructions sent to the browser with every page.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // Do not guess a file's type from its contents.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Share only the site's address, not the full page address, with other sites.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Only this site may show its pages inside a frame. The editor's
          // live preview is a frame of this same site, so it still works.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // The app never needs the camera, microphone or location.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          // "Only ever use the secure https connection for this site, for the
          // next two years." Browsers ignore it on http (your own computer).
          // (No "preload": that list is very hard to get off again.)
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          // A page opened from Studio can't reach back into Studio's window.
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
