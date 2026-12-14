import "server-only"; // stops the build if a browser-side file ever imports this one

// Sends an email through Brevo (the same service that sends the sign-in
// codes). Used for the "New sign-in" alert (Milestone 3.2) and the
// Contact page form (2026-12-14).
//
// The sign-in codes go Supabase → Brevo by SMTP (set up in Supabase). Emails
// that Studio itself sends use Brevo's web API instead, with two private
// settings (.env.local on your computer, Netlify's environment variables online):
//   BREVO_API_KEY    the key from Brevo > SMTP & API > API Keys. SECRET:
//                    whoever has it can send email as MigsFlow.
//   EMAIL_FROM       the sender address, one Brevo has verified
//                    (Brevo > Senders, Domains & Dedicated IPs).
// If either is missing, nothing is sent and the server log says so.

type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  /** Where "Reply" goes (the contact form uses the visitor's email). */
  replyTo?: { email: string; name?: string };
};

export async function sendEmail(email: Email): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.warn("[email] not sent: BREVO_API_KEY or EMAIL_FROM is not set");
    return false;
  }
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "MigsFlow Studio", email: from },
        to: [{ email: email.to }],
        subject: email.subject,
        htmlContent: email.html,
        textContent: email.text,
        ...(email.replyTo ? { replyTo: email.replyTo } : {}),
      }),
      cache: "no-store",
      // Never hold up someone's sign-in for long because the email service is slow.
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      // Brevo's reason (for example "unauthorized" or "sender not valid"); never the key or the email itself.
      const body = (await response.json().catch(() => ({}))) as { code?: string; message?: string };
      console.warn(`[email] Brevo refused: ${response.status} ${body.code ?? ""} ${body.message ?? ""}`);
      return false;
    }
    return true;
  } catch (error) {
    console.warn(`[email] could not reach Brevo: ${error instanceof Error ? error.name : "unknown error"}`);
    return false;
  }
}
