# MigsFlow Studio: security

How Studio keeps customers' accounts and data safe, what is checked automatically, and the few things only Miguelle can do (in Supabase, GitHub or Netlify). Written 2026-11-29 (Phase 3, Milestone 3.6). Keep it current when something changes.

## What protects what

| Risk | What stops it | Where |
|---|---|---|
| Someone signs in as a customer | Email codes or Google (no passwords to steal); Cloudflare Turnstile on Log in and Create account; optional two-step verification (required for the admin); "New sign-in" email for a new device; Signed-in devices list; Sign out of all devices | `components/marketing/auth/`, `proxy.ts`, `lib/server/sign-in-alert.ts` |
| A customer reaches another customer's data | Row Level Security on every table and on the picture storage: the database itself only ever answers with your own rows. Checked on every `npm test` | `supabase/migrations/`, `tests/database.test.mjs` |
| A stolen one-step sign-in for an account with two-step | The database answers nothing until the second step is done | `public.mfa_ok()` in `0001_studio_tables.sql` |
| Someone gets an uploaded picture | Pictures are in a private folder; `/media/<id>` fetches the picture as the signed-in person and sends it back itself, so there's never a shareable link (fixed 2026-11-29 after the two-account test) | `app/media/[id]/route.ts`, `0003_media.sql` |
| A browser changes what it shouldn't (prices, purchases, publishing) | Browsers may only write specific columns; publishing, domains and purchases go through database functions or (later) the server | migrations |
| A malicious script on a page | Content Security Policy: scripts, data and frames only from Studio, this Supabase project and Cloudflare | `next.config.ts` |
| An insecure connection | HTTPS everywhere (Netlify certificate) plus the Strict-Transport-Security header | `next.config.ts` |
| Studio shown inside another site to trick people | `frame-ancestors 'self'` and `X-Frame-Options: SAMEORIGIN` | `next.config.ts` |
| Secret keys leaking | Secrets only in `.env.local` (never committed) and Netlify ("Contains secret values"); none in `NEXT_PUBLIC_` settings; the commit checks look for key patterns | `.gitignore`, `.env.example` |
| An add-on with a known security hole | `npm audit` in every GitHub check; Dependabot opens update pull requests weekly | `.github/` |
| Flooding sign-in codes or sign-in attempts | Turnstile, plus Supabase's own rate limits (see below) | Supabase settings |

## Checked automatically

- **On your computer:** `npm test` (database rules, sign-in pieces, publish checklist), `npm run lint`, `npm run typecheck`.
- **On GitHub, every push and pull request:** the same, plus `npm audit` (`.github/workflows/checks.yml`). A red X means something failed; the **Actions** tab says what.
- **Weekly:** Dependabot looks for newer versions of the add-ons and opens pull requests (`.github/dependabot.yml`).

## Miguelle's steps

### 1. Turn on GitHub's security alerts (once)
GitHub → the MigsFlow_Studio repository → **Settings** → **Advanced Security** (or "Code security"):
- **Dependabot alerts:** Enable.
- **Dependabot security updates:** Enable.
- **Secret scanning** and **Push protection:** Enable if offered. They stop a commit that contains a secret key.

### 2. Check Supabase's rate limits (once, and before launch)
Supabase → **Authentication** → **Rate Limits**. These cap how often someone can ask for codes or sign in. Note what they are; before launch, raise "emails sent per hour" so real customers aren't blocked, but keep the others at their defaults.

### 3. The two-account test (before launch, and after big changes)
Proves on the real site that one customer can't reach another's things. With two accounts (A and B) in two different browsers:
1. As A, open a website in the editor and copy the address (it ends in `/dashboard/websites/<id>/edit`).
2. As B, paste that address. Expected: "website not found", never A's website.
3. As A, open a picture from the Media library in a new tab and copy its address (`/media/<id>`).
4. As B, paste that address. Expected: "Not found".
5. As B, check Overview, My websites, Media library and Billing show only B's things.

### 4. Backups
- **Supabase's free plan makes no automatic backups**, and Supabase may stop keeping any for free projects. Daily automatic backups come with the **Pro plan**. ([Supabase: Database Backups](https://supabase.com/docs/guides/platform/backups), [Free plan backups FAQ](https://supabase.com/kb/faqs/platform/free-plan-backups))
- Database backups don't include uploaded pictures; those need copying separately.
- **The plan:** while Studio holds only test data, nothing to do: the table structure is in `supabase/migrations/` (in GitHub) and can be rebuilt. **Before the first real customer, move the Supabase project to the Pro plan** so the database is backed up daily, and decide how pictures are copied.

### 5. Watch the logs (now and then)
- Supabase → **Authentication** → **Logs**: sign-ins, failed codes, captcha failures.
- Netlify → **Logs** → **Functions**: lines starting `[Google sign-in]`, `[sign-in alert]` or `[email]` explain sign-in or email problems.

### 6. When someone asks for their data or to delete their account
The privacy policy (`/privacy`) promises this within a few business days. Until there's a button for it:
- **A copy of their data:** Supabase → **Table Editor**: their rows in `profiles`, `websites`, `activity`, `media` and `user_devices` (filter by their id, shown in Authentication → Users). Export as CSV.
- **Delete the account:** Supabase → **Authentication** → **Users** → the person → **Delete user**. That removes their profile, websites, activity, publish history and device list automatically. **Their pictures are not removed automatically:** also go to **Storage** → `media` → the folder named with their id → delete it.

### 7. Keys that expire
| Key | Where it lives | Expires |
|---|---|---|
| Brevo SMTP key (sign-in codes) | Supabase → Authentication → Emails → SMTP | 2027-11-28, or after 90 days with no email sent |
| Brevo API key "Studio Alert" (new sign-in emails) | `.env.local`, Netlify | 2027-11-29, or after 90 days with no email sent |
| Google client secret | `.env.local`, Netlify | Doesn't expire; replace it if it ever leaks |

If sign-in codes or alert emails stop, check these first.

### Before launch (from the project log)
Publish the Google app, switch the Brevo sender to the migsflow.studio address, turn on DNSSEC at Porkbun, raise the email rate limit, write the privacy policy and terms, move Supabase to Pro (backups), run the two-account test.
