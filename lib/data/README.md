# lib/data — the doorway between frontend and backend

Pages and components get and save data **only** by calling functions in this folder.

- **Phase 1–2:** these functions returned sample data kept in the browser's `localStorage`.
- **Phase 3 (Milestone 3.3, now):** they read and write the Supabase database, as the signed-in person. The tables and their safety rules are in `supabase/migrations/0001_studio_tables.sql`; `tests/database.test.mjs` checks those rules on every `npm test`. The database itself makes sure each person only reaches their own rows, whatever a page asks for.

Nothing outside this folder imports from `lib/mock/` or `lib/server/`.

| File | What it answers | Runs in |
|---|---|---|
| `customer.ts` | Who is signed in? Their name, business and whether they're the admin | server |
| `profile.ts` | Save Account settings to the profile | browser |
| `websites.ts` | Their websites (and the practice website for a new account); save a draft; publish (simulated) | browser |
| `activity.ts` | What did they do recently? | browser |
| `publishing.ts` | Publish history | browser |
| `billing.ts` | Purchases (empty until Phase 4) | browser |
| `domains.ts` | Add, check (simulated) and remove a custom domain | browser |
| `media.ts` | Uploaded pictures: Supabase Storage (private folder per account) + the `media` table; shown through `/media/<id>` | browser |
| `templates.ts` | The template catalog (in code: `lib/mock/templates.ts`) | either |
| `rows.ts` | (internal) translates database rows into the app's shapes | either |
