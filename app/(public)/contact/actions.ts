"use server";

import { sendEmail } from "@/lib/server/email";
import { TOPICS } from "./topics";

// The Contact page form (Miguelle, 2026-12-14): Studio questions only, kept
// apart from the contact page on migsflow.com. Sends one email through Brevo
// (lib/server/email.ts) to CONTACT_TO, with "Reply" going to the visitor.
// Nothing is saved in the database.
//
// Settings (.env.local and Netlify): BREVO_API_KEY and EMAIL_FROM (already
// used for sign-in alerts) and CONTACT_TO, the inbox that gets the messages.

const FALLBACK_TO = "miguelle@migsflow.com";

export type ContactField = "name" | "email" | "topic" | "message";

export type ContactState = {
  status: "idle" | "error" | "sent";
  /** Shown above the form when sending fails for a reason that isn't one field. */
  message?: string;
  errors?: Partial<Record<ContactField, string>>;
  /** What the visitor typed, so nothing is lost after an error. */
  values?: Partial<Record<ContactField, string>>;
};


const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function sendContactMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: a field people never see. Bots fill it in; pretend it worked.
  if (field(formData, "company")) return { status: "sent" };

  const values = {
    name: field(formData, "name"),
    email: field(formData, "email"),
    topic: field(formData, "topic"),
    message: field(formData, "message"),
  };

  const errors: ContactState["errors"] = {};
  if (!values.name) errors.name = "Please enter your name.";
  else if (values.name.length > 100) errors.name = "Please keep your name under 100 characters.";
  if (!values.email) errors.email = "Please enter your email so we can reply.";
  else if (values.email.length > 200 || !EMAIL_PATTERN.test(values.email))
    errors.email = "Please enter an email like name@example.com.";
  if (!(TOPICS as readonly string[]).includes(values.topic)) errors.topic = "Please choose what your message is about.";
  if (values.message.length < 10) errors.message = "Please tell us a little more (at least 10 characters).";
  else if (values.message.length > 5000) errors.message = "Please keep your message under 5,000 characters.";

  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  const to = process.env.CONTACT_TO || FALLBACK_TO;
  const text = [
    `New message from the MigsFlow Studio contact page`,
    ``,
    `Name: ${values.name}`,
    `Email: ${values.email}`,
    `Topic: ${values.topic}`,
    ``,
    values.message,
    ``,
    `Reply to this email to answer ${values.name}. Promised reply time: 24 to 48 business hours.`,
  ].join("\n");
  const html = `<p><strong>New message from the MigsFlow Studio contact page</strong></p>
<p>Name: ${escapeHtml(values.name)}<br>Email: ${escapeHtml(values.email)}<br>Topic: ${escapeHtml(values.topic)}</p>
<p style="white-space:pre-wrap">${escapeHtml(values.message)}</p>
<p style="color:#666">Reply to this email to answer ${escapeHtml(values.name)}. Promised reply time: 24 to 48 business hours.</p>`;

  const sent = await sendEmail({
    to,
    subject: `Studio contact: ${values.topic} (${values.name})`.replace(/[\r\n]+/g, " "),
    html,
    text,
    replyTo: { email: values.email, name: values.name.replace(/[\r\n]+/g, " ") },
  });

  if (!sent) {
    return {
      status: "error",
      message: `Sorry, your message didn't go through. Please try again in a minute, or email us at ${FALLBACK_TO}.`,
      values,
    };
  }
  return { status: "sent" };
}
