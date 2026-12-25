# MigsFlow Studio: developer guide

A map of the project for developers joining it: what is frontend, what is backend, and where each runs. Written 2026-12-14.

**Stack:** Next.js 16.4 (App Router), React 19, TypeScript, Tailwind CSS 4, Supabase (Postgres, Auth, Storage), hosted on Netlify. Node 24 (`.nvmrc`).

**Other docs:** `CLAUDE.md` (project decisions, current state, change log), `documentation/project-brief.md` (scope), `documentation/security.md` (what protects what), `documentation/template-guide.md` (how templates are built), `handbook/CLAUDE.md` (MigsFlow coding standards).

## Why there are no `frontend/` and `backend/` folders

Next.js needs `app/`, `public/`, `proxy.ts` and its config files at the project root. With Supabase there is also no separate server program to put in a `backend/` folder. The project is one Next.js app, and the split is drawn by folder instead (decided 2026-11-22):

- **Frontend:** what the visitor sees (pages, components, templates, styles).
- **Backend:** what runs only on the server or in Supabase (database rules, sign-in handling, secret keys, emails).
- **The doorway:** `lib/data/`. Pages and components never talk to the database directly; they call functions in this folder.

```
Browser ──> app/ pages + components/ ──> lib/data/ ──> Supabase (database, rules, storage)
                                              │
                    app/auth, app/media ──> lib/server/ (secrets: Google, Brevo email)
                    proxy.ts (runs before every page: sign-in refresh, access checks)
```

## Frontend

| Path | What it is |
|---|---|
| `app/(public)/` | Public pages: home, `templates/` (marketplace, industry pages, a page per template), `pricing/`, `privacy/`, `login/`, `signup/`, `verify/` (two-step code) |
| `app/(dashboard)/dashboard/` | Customer dashboard: Overview, `websites/`, `media/`, `domains/`, `publishing/`, `billing/`, `settings/` |
| `app/(editor)/dashboard/websites/[id]/edit/` | The Website Editor (its own layout, no sidebar) |
| `app/preview/` | A customer's website or a template shown on its own, as visitors would see it |
| `app/layout.tsx`, `app/globals.css` | Root layout, design tokens (light and dark themes), global styles |
| `app/fonts/` | Studio's self-hosted fonts (Poppins, Orbitron); no Google Fonts |
| `app/not-found.tsx`, `global-error.tsx`, `robots.ts`, `sitemap.ts`, icons, `opengraph-image.*` | Error pages, SEO files, icons |
| `components/ui/` | Shared building blocks: Button, Card, Badge, dialogs, Toast, ThemeToggle, BackToTop |
| `components/site/` | The new public look (2026-12-24), replacing `components/marketing/` page by page: `Eyebrow`, `PhoneFrame`; `home/` holds the new homepage's sections (`Hero`). The header is still `components/marketing/SiteHeader` |
| `components/motion/` | Scroll animations for the new public look (GSAP): `ScrollMotion.tsx` is the one client file; sections only add `data-reveal` / `data-scrub` attributes |
| `components/marketing/` | Public-site pieces: header, footer, hero, template cards and showcase; `auth/` holds the sign-in forms, `landing/` the homepage sections |
| `components/dashboard/` | Dashboard screens and cards (sidebar, website list, settings, two-step, devices, tour) |
| `components/editor/` | Editor panel, fields, live preview pane, publish dialog |
| `components/preview/` | How a website is drawn in the preview and the editor's click-to-edit layer |
| `hooks/` | React hooks (`useLoad` for loading/error/empty states, device frame, picture addresses) |
| `templates/` | The website designs customers buy: one folder per template (schema, sample content, sections), plus the registry, validation, publish checks and the fonts customers can pick (`font-files/`) |
| `lib/editor/`, `lib/media/` | Browser-side editor helpers and image preparation before upload |
| `lib/` single files | Shared helpers and settings: `site.ts` (domain, name), `navigation.ts`, `theme.ts`, `types.ts`, `format.ts`, `industries.ts`, `onboarding.ts`, `showcase.ts`, `validation.ts`, `website-*.ts`, `preview-messages.ts` |
| `lib/mock/templates.ts` | Template list and prices (the one place prices live until Stripe) |
| `public/` | Static files: `images/`, and `studio-bridge.js`/`.css` (the editor's helper inside hand-written HTML templates) |

## The doorway

| Path | What it is |
|---|---|
| `lib/data/` | The only code pages call for data. Each file reads or writes Supabase as the signed-in person. Its `README.md` lists every file and whether it runs on the server or in the browser. |

## Backend

| Path | What it is | Runs |
|---|---|---|
| `supabase/migrations/` | Tables, Row Level Security rules, storage bucket rules, numbered `0001`–`0004`. **Run in order in the Supabase SQL Editor before deploying code that needs them.** | Supabase |
| `supabase/email-templates/` | Sign-in code and sign-up emails, pasted into Supabase's settings | Supabase |
| `supabase/README.md` | Every Supabase dashboard setting, written down so it can be repeated | |
| `proxy.ts` | Runs before matching pages: refreshes the sign-in, sends signed-out people to Log in and people mid two-step to `/verify` (Next.js 16's name for middleware) | Server |
| `app/auth/` | Route handlers: Google sign-in (`google/`, `google/callback/`), after sign-in (device note, new-sign-in email), sign out | Server |
| `app/media/[id]/route.ts` | Serves an uploaded picture only to its owner (downloads from Storage as the signed-in person; no shareable links) | Server |
| `lib/server/` | Server-only code that may use secrets: `email.ts` (Brevo; also sends the `/contact` form from `app/(public)/contact/actions.ts` to `CONTACT_TO`), `google.ts`, `sign-in-alert.ts`. Marked `server-only`, so importing it into browser code fails the build | Server |
| `lib/supabase/` | Supabase connections: `server.ts` (server), `client.ts` (browser, sign-in forms only), `config.ts` (the two public settings) | Both |
| `lib/auth/` | Sign-in helpers with no secrets: Google OAuth steps, safe redirect check (also used by the sign-in forms), new-device detection | Both |
| `next.config.ts` | Security headers (Content Security Policy, HSTS) | Server |
| `netlify.toml` | Netlify build settings | Netlify |

## Settings and secrets

- `.env.example` lists every setting and says which are public. Copy it to `.env.local` (never committed). Netlify has the same names under Site configuration > Environment variables.
- Anything starting with `NEXT_PUBLIC_` goes to every visitor's browser, so only public values go there (the Supabase URL and publishable key, the Turnstile site key).
- **Secret:** `GOOGLE_CLIENT_SECRET`, `BREVO_API_KEY`. Server only, never in code or chat. The Turnstile secret lives in Supabase, not here.
- The database decides who sees what (Row Level Security), so the publishable key is safe in the browser.

## Tests, tools and checks

| Path | What it is |
|---|---|
| `tests/` | `npm test`: `database.test.mjs` runs the migrations in an in-memory Postgres (PGlite) and checks that nobody reaches another person's data; the rest test sign-in helpers, validation and publish checks |
| `tools/` | Scripts for template content and pictures (usage in `CLAUDE.md`, "Commands") |
| `.github/workflows/checks.yml` | On every push and pull request: lint, typecheck, tests, `npm audit` |
| `.github/dependabot.yml` | Weekly dependency updates (TypeScript and `@types/node` major versions are ignored on purpose) |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm test
npm run build      # before every push
```

The first visit to each page in `npm run dev` takes a second or two while it builds; later visits are instant. If startup takes minutes, check the computer's free memory first (2026-12-14: the cause was a Mac out of memory, not the project).

## Working together

- Work on a branch and open a pull request; don't push straight to `main`.
- Database changes go in a new numbered file in `supabase/migrations/`, with a matching promise in `tests/database.test.mjs`. Never edit a migration that has already been run.
- Pages get data only through `lib/data/`. Secrets only in `lib/server/` or route handlers.
- This Next.js version differs from older ones: read the guide in `node_modules/next/dist/docs/` before using an API (see `AGENTS.md`).
- **Where things stand and what's next:** `CLAUDE.md`, Section 2 ("Where things stand") and the Roadmap. Phases 1–3 (prototype, marketplace, Supabase accounts and security) are done; Phase 4 is Stripe payments.
