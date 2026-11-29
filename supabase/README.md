# supabase — the database and sign-in settings

Supabase runs on Supabase's servers, not in this project. These files are the written record of how it's set up, so the setup can be reviewed and repeated.

- Project URL: `https://ernmervuwgyvvhwnhwqj.supabase.co` (public). Keys live in `.env.local` and Netlify, never here.
- `email-templates/`: the sign-in emails, to paste into Supabase (each file says where).
- From Milestone 3.3: the table definitions and their Row Level Security rules (each customer reaches only their own data).

## Dashboard settings (Milestone 3.1)

| Where in Supabase | Setting |
|---|---|
| Authentication > URL Configuration | Site URL `https://migsflow.studio`. Redirect URLs: none needed any more (they were for Supabase's own Google return trip, replaced on 2026-11-28) |
| Authentication > Sign In / Providers > Email | Email on; Confirm email on; OTP length **8**; OTP expiry **3600** seconds |
| Authentication > Emails > Templates | "Magic Link" and "Confirm signup" from `email-templates/` |
| Authentication > Sign In / Providers > Google | On, with the Client ID (and secret) from Google Cloud. Studio does the Google trip itself (`app/auth/google/`) and hands Supabase the signed note (`signInWithIdToken`); Supabase checks it against this Client ID |
| Authentication > Emails > SMTP Settings | Brevo (Supabase's own sender only reaches the project's team, a few emails an hour) |
| Authentication > Attack Protection | Captcha protection on, provider Cloudflare Turnstile, with the Turnstile **secret** key (widget "MigsFlow Studio", hostnames localhost and migsflow.studio, Managed mode) |
| Database > Settings (at creation) | "Enable RLS on new tables automatically": on |

## Google Cloud (project "MigsFlow Studio", owned by the Google account for miguelle@migsflow.com)

- Clients > the web client: Authorized redirect URIs `http://localhost:3000/auth/google/callback` and `https://migsflow.studio/auth/google/callback`. Its ID and secret go in `.env.local` and Netlify as `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (server only).
- Data Access: openid, email, profile only. Audience: External, Testing (publish before launch). No logo (avoids review).
