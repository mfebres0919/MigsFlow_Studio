# lib/server — backend code that may use secrets

Code that runs **only on the server** and may use secret keys. Now: `email.ts` (Brevo), `google.ts` (Google sign-in) and `sign-in-alert.ts` (new-sign-in email). Later: Stripe payments, publishing and the form inbox. Each file starts with `import "server-only"`, so using it in browser code fails the build.

Rules:
- Nothing here is ever imported by a Client Component (a file starting with `"use client"`), or the secrets would be sent to the browser.
- Secrets come from environment variables, never from the code and never from a `NEXT_PUBLIC_` variable.

