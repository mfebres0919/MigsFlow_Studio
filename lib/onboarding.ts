// The words and pieces of onboarding (Phase 3, Milestone 3.5), in one place
// so they're easy to change.

/**
 * Miguelle's welcome video, shown in the first step of the tour. null until
 * it's recorded: the tour then shows a "coming soon" spot in its place.
 * When it's ready, put its address here: a file in public/ (for example
 * "/videos/welcome.mp4") plays in Studio's own player.
 */
export const WELCOME_VIDEO: string | null = null;

/** One stop on the tour. "target" names the data-tour marker it points at; none = a centered window. */
export type TourStep = { target?: string; title: string; text: string };

export const tourSteps: TourStep[] = [
  {
    title: "Welcome to MigsFlow Studio",
    text: "Here's a quick look around: it takes about a minute. You can skip it and come back to it any time from Account settings.",
  },
  {
    target: "checklist",
    title: "Your getting-started list",
    text: "Your next steps, ticked off by themselves as you go. Each one takes you straight to the right place.",
  },
  {
    target: "websites",
    title: "Your websites",
    text: "Your practice website is waiting here. Open it to change the words, photos and colors, and watch the preview update as you type.",
  },
  {
    target: "media",
    title: "Media library",
    text: "Your logo and photos, saved privately to your account. Use them on any of your websites.",
  },
  {
    target: "publishing",
    title: "Hosting & publishing",
    text: "When your website looks right, publish it from here or from the editor. Nobody sees it until you do.",
  },
  {
    target: "account",
    title: "Account settings",
    text: "Your details, the devices you're signed in on, and two-step verification. We recommend turning it on.",
  },
];
