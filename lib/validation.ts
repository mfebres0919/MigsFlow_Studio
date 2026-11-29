// The rules for what may be typed into Studio's own forms. They live here,
// apart from the forms, so one set of rules can be shared (and later tested,
// and repeated on the server, which must never trust what a browser sends).
//
// Each rule returns a message to show, or null when the value is fine.

/** Tidies what someone typed into a domain box: "https://WWW.Example.com/" → "example.com". */
export function cleanDomain(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
}

export function validateDomain(domain: string): string | null {
  if (!domain) return "Enter your domain, for example yourbusiness.com.";
  // Letters, numbers and hyphens in each part, with at least one dot and a real-looking ending.
  if (!/^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/.test(domain) || !/\.[a-z]{2,}$/.test(domain)) {
    return "That does not look like a domain. It should look like yourbusiness.com.";
  }
  return null;
}

export function validateName(name: string): string | null {
  return name.trim() ? null : "Enter a name.";
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) return "Enter an email address.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : "Enter a valid email address, like you@example.com.";
}

/** Tidies a typed sign-in code: "123 456" or "123-456" → "123456". */
export function cleanCode(code: string): string {
  return code.replace(/[\s-]/g, "");
}

/**
 * How many digits the emailed sign-in code has. It must match Supabase >
 * Authentication > Sign In / Providers > Email > "Email OTP Length"
 * (Miguelle set 8 on 2026-11-28: more digits are harder to guess).
 * Change both together.
 */
export const CODE_LENGTH = 8;

/** How many digits an authenticator app shows (Google Authenticator, 1Password, Authy …): always 6, changing every 30 seconds. */
export const APP_CODE_LENGTH = 6;

export function validateAppCode(code: string): string | null {
  if (!code) return `Enter the ${APP_CODE_LENGTH}-digit code from your authenticator app.`;
  return new RegExp(`^\\d{${APP_CODE_LENGTH}}$`).test(code)
    ? null
    : `The code is ${APP_CODE_LENGTH} numbers. Check your authenticator app and try again.`;
}

export function validateCode(code: string): string | null {
  if (!code) return `Enter the ${CODE_LENGTH}-digit code from the email.`;
  return new RegExp(`^\\d{${CODE_LENGTH}}$`).test(code)
    ? null
    : `The code is ${CODE_LENGTH} numbers. Check the email and try again.`;
}
