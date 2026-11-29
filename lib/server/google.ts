import "server-only"; // stops the build if a browser-side file ever imports this one

// The Google settings, read from the server's private settings
// (.env.local on your computer, Netlify's environment variables online).
//
// GOOGLE_CLIENT_SECRET is the combination to the safe: whoever has it can
// pretend to be Studio when talking to Google. So it has no NEXT_PUBLIC_
// in front of its name, which keeps it out of every visitor's browser.
export function googleSettings() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}
