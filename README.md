# MigsFlow Studio

Self-service website platform: small businesses buy a template, edit it in a dashboard and (later) publish it. Phases 1–3 are built (dashboard, marketplace, Supabase accounts and data); payments are next. Scope: `documentation/project-brief.md`. Decisions and change log: `CLAUDE.md`.

**New developer? Start with `documentation/developer-guide.md`**: every folder sorted into frontend and backend, settings and secrets, tests and how to work together.

Sign-in, websites and uploads are real (Supabase); payments, publishing and domains are still simulated and labeled on screen.

## Run it

In the VS Code terminal, inside this folder:

```bash
npm install        # once, and whenever package.json changes
npm run dev        # the site at http://localhost:3000 (Ctrl+C stops it)
npm run lint       # checks the code for mistakes, including accessibility problems
npm run typecheck  # checks the TypeScript types
npm test           # database security rules and helper tests
npm run build      # production build; run before every push
```

Copy `.env.example` to `.env.local` and fill it in first (Supabase, Google, Brevo).

## What to look at

| Address | What it is |
|---|---|
| `/` | Landing page; `/templates` is the marketplace, `/pricing`, `/login`, `/signup` |
| `/dashboard` | Overview |
| `/dashboard/websites` | My Websites |
| `/dashboard/websites/<id>/edit` | The Website Editor |
| `/dashboard/media` | Media Library |
| `/dashboard/domains` | Domains (simulated) |
| `/dashboard/publishing` | Hosting & Publishing (simulated) |
| `/dashboard/billing` | Billing (sample data) |
| `/dashboard/settings` | Account Settings |
| `/preview/<id>` | A website on its own, as visitors would see it |

## Where things live

| Side | Folders |
|---|---|
| Frontend | `app/(public)`, `app/(dashboard)`, `app/(editor)`, `app/preview` (pages), `components/`, `templates/` (the website designs customers buy), `hooks/`, `public/` |
| Backend | `supabase/` (database, security rules, emails), `proxy.ts`, `app/auth/` and `app/media/` (server routes), `lib/server/` (secrets), `lib/supabase/`, `next.config.ts` (security headers) |
| The doorway between them | `lib/data/` (the only code pages call for data) |

Full map: `documentation/developer-guide.md`. `templates/types.ts` explains how a template, its schema and a website's content fit together.
