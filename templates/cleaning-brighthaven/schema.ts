import type { ListField, SectionSchema, SimpleField, TemplateSchema } from "@/templates/types";

// Everything a customer may change in the Bright Haven template. Every
// address here ("home" + section key + field key) matches a marker in
// public/site-templates/cleaning-brighthaven/ (index.html and the two text pages).
//
// Built 2026-12-16 from Miguelle's hand-off notes
// (Studio_Templates/cleaning/cleaning-brighthaven/documentation/studio-handoff.md).

const text = (key: string, label: string, extra: Partial<SimpleField> = {}): SimpleField => ({ key, label, type: "text", ...extra });
const longText = (key: string, label: string, extra: Partial<SimpleField> = {}): SimpleField => ({ key, label, type: "longText", ...extra });

// Where a button goes: only a part of the home page, picked from a list
// (Miguelle, 2026-12-16), so a button can never point nowhere.
const destinations = [
  { value: "#services", label: "Services section" },
  { value: "#results", label: "Gallery section (before and after)" },
  { value: "#about", label: "About section" },
  { value: "#contact", label: "Contact section (the form)" },
];
const goesTo = (key: string, label = "Where it goes"): SimpleField => ({
  key,
  label,
  type: "choice",
  options: destinations,
  help: "If you switch off the before and after photos, don't send a button there.",
});

// A list the customer can add to and remove from (studio-bridge.js "Lists").
function list(field: Omit<ListField, "type">): ListField {
  return { ...field, type: "list" };
}

// Before and after pairs: one list per filter, up to 3 each (Miguelle, 2026-12-16).
// A filter with no pairs hides itself.
const pairs = (key: string, label: string): ListField =>
  list({
    key,
    label,
    help: "Up to 3 pairs. Only use photos of your own work.",
    itemLabel: "pair",
    maxItems: 3,
    publishCheck: "required",
    fields: [
      { key: "before", label: "Before photo", type: "image" },
      { key: "after", label: "After photo", type: "image" },
      text("category", "Room label"),
      text("title", "Title"),
      longText("text", "Text"),
    ],
  });

const site: SectionSchema[] = [
  {
    key: "business",
    label: "Business details",
    fields: [
      text("name", "Business name", { help: "Your full name, as on your paperwork. Shown in the copyright line and on the Privacy Policy and Accessibility pages.", publishCheck: "required" }),
      { key: "logo", label: "Your logo", type: "image", optional: true, help: "Optional. Replaces the round drop icon. If your logo already shows your name, empty the two lines below." },
      text("logoName", "Name beside the logo", { help: "For example: Bright Haven. Leave empty to show only your logo.", publishCheck: "recommended" }),
      text("tagline", "Line under the name", { help: "For example: Cleaning Services. Leave empty to hide it." }),
    ],
  },
  {
    key: "brand",
    label: "Colors",
    description: "Buttons, highlights, the logo mark, the footer and the soft background curves all follow these three colors, in light and dark mode.",
    fields: [
      { key: "primary", label: "Main color", type: "color", help: "Pick a strong, fairly dark color: white text sits on it." },
      { key: "accent", label: "Light color", type: "color", help: "A lighter version of your main color, for highlights." },
      { key: "navy", label: "Dark color", type: "color", help: "A very dark version of your main color. Buttons fade from the main color into this one. The footer and dark mode take their color from it too." },
      {
        key: "darkMode",
        label: "Dark mode switch",
        type: "choice",
        options: [
          { value: "on", label: "On: visitors can switch to dark mode" },
          { value: "off", label: "Off: light mode only" },
        ],
        help: "The sun and moon button in the menu bar.",
      },
    ],
  },
  {
    key: "contact",
    label: "Contact information",
    description: "Shown in the top bar, the contact section, the footer and the phone bar, and on the Privacy Policy and Accessibility pages.",
    fields: [
      { key: "phone", label: "Phone number", type: "phone", help: "Used for both calls and texts.", publishCheck: "required" },
      { key: "email", label: "Email address", type: "email", publishCheck: "required" },
      text("hours", "Opening hours", { help: "For example: Mon – Sat: 8:00 am – 6:00 pm.", publishCheck: "required" }),
      text("area", "Service area", { help: "Shown in the footer, e.g. Houston, TX & surrounding areas.", publishCheck: "required" }),
    ],
  },
  {
    key: "menu",
    label: "Menu button",
    description: "The button at the top right of every page. The menu links themselves are fixed: they go to the parts of your home page.",
    fields: [text("button", "Words on the button"), goesTo("buttonTarget")],
  },
  {
    key: "footer",
    label: "Footer",
    fields: [longText("text", "Short description", { help: "A sentence or two about your business, under the logo.", publishCheck: "required" })],
  },
  {
    key: "phoneBar",
    label: "Phone bar",
    description: "The bar along the bottom of the screen on phones.",
    fields: [text("call", "Call button"), text("text", "Text button"), text("button", "Third button"), goesTo("buttonTarget", "Where the third button goes")],
  },
];

const home: SectionSchema[] = [
  {
    key: "seo",
    label: "Search engine listing",
    description: "What people see when your website shows up in a Google search.",
    fields: [
      text("title", "Page title", { help: "Your business name and what you do, under 50 characters. Shown in Google and on the browser tab.", publishCheck: "required" }),
      longText("description", "Short description", { help: "One or two sentences with your business name, about 150 characters. Shown under the title in Google.", publishCheck: "required" }),
    ],
  },
  {
    key: "topBar",
    label: "Top bar",
    description: "The thin bar above the menu, on tablets and computers: your hours, phone, email and social media icons.",
    hideable: true,
    fields: [
      { key: "facebook", label: "Facebook page", type: "url", help: "Paste the address of your page. Leave empty to hide the icon." },
      { key: "instagram", label: "Instagram profile", type: "url", help: "Leave empty to hide the icon." },
      { key: "tiktok", label: "TikTok profile", type: "url", help: "Leave empty to hide the icon." },
    ],
  },
  {
    key: "hero",
    label: "Hero section",
    description: "The first thing visitors see: big heading, buttons and background photos.",
    fields: [
      text("eyebrow", "Small label above the heading", { publishCheck: "recommended" }),
      text("heading", "Heading"),
      text("headingAccent", "Highlighted end of the heading", { help: "Shown in your brand colors." }),
      longText("text", "Text"),
      text("primaryButton", "Main button"),
      goesTo("primaryTarget", "Where the main button goes"),
      text("secondaryButton", "Second button"),
      goesTo("secondaryTarget", "Where the second button goes"),
      list({
        key: "trust",
        label: "Trust points",
        help: "Only claim what is true for your business. Remove them all to hide this row.",
        itemLabel: "point",
        maxItems: 3,
        publishCheck: "required",
        fields: [text("text", "Text")],
      }),
      list({
        key: "slides",
        label: "Background photos",
        help: "They fade from one to the next behind the heading.",
        itemLabel: "photo",
        maxItems: 6,
        publishCheck: "recommended",
        fields: [{ key: "image", label: "Photo", type: "image" }],
      }),
    ],
  },
  {
    key: "services",
    label: "Services section",
    description: "Each service gets a tab, a card, and its own choice in the contact form.",
    fields: [
      text("eyebrow", "Small label above the heading"),
      text("heading", "Heading"),
      text("quoteLink", "Link beside the heading"),
      goesTo("quoteTarget", "Where that link goes"),
      list({
        key: "items",
        label: "Your services",
        itemLabel: "service",
        maxItems: 8,
        publishCheck: "recommended",
        fields: [
          text("name", "Service name", { help: "Shown on its tab and in the contact form." }),
          { key: "image", label: "Photo", type: "image" },
          text("tag", "Tag on the photo", { help: "For example: #DeepClean. Leave empty to hide it." }),
          text("title", "Card heading"),
          longText("text", "Card text"),
          text("chip1", "Included 1"),
          text("chip2", "Included 2"),
          text("chip3", "Included 3"),
          text("chip4", "Included 4"),
          text("chip5", "Included 5", { help: "Leave empty to show fewer." }),
          text("chip6", "Included 6", { help: "Leave empty to show fewer." }),
          text("link", "Quote link", { help: "For example: Get a Deep Cleaning Quote." }),
        ],
      }),
    ],
  },
  {
    key: "gallery",
    label: "Gallery section",
    description: "Your before and after photos. Switch this off if you don't have your own yet.",
    hideable: true,
    fields: [
      text("eyebrow", "Small label above the heading"),
      text("heading", "Start of the heading"),
      text("headingAccent", "Highlighted part of the heading", { publishCheck: "recommended" }),
      text("headingEnd", "End of the heading"),
      longText("text", "Text"),
      text("button", "Button"),
      goesTo("buttonTarget", "Where the button goes"),
      text("filterAll", "Filter: all photos"),
      text("filterKitchens", "Filter: kitchens"),
      text("filterBathrooms", "Filter: bathrooms"),
      text("filterLiving", "Filter: living areas"),
      text("hint", "Hint under the photo"),
      pairs("kitchens", "Kitchen photos"),
      pairs("bathrooms", "Bathroom photos"),
      pairs("living", "Living area photos"),
    ],
  },
  {
    key: "review",
    label: "Customer review",
    description: "The review beside the before and after photos. Only use a real review from one of your customers, or switch this off.",
    hideable: true,
    fields: [
      longText("quote", "Review", { publishCheck: "required" }),
      text("name", "Who said it", { help: "For example: Jessica M.", publishCheck: "required" }),
      text("role", "Who they are", { help: "For example: Homeowner." }),
      text("initials1", "First circle", { help: "Two letters." }),
      text("initials2", "Second circle", { help: "Two letters." }),
    ],
  },
  {
    key: "about",
    label: "About section",
    fields: [
      { key: "image", label: "Photo", type: "image", publishCheck: "recommended" },
      text("eyebrow", "Small label above the heading", { publishCheck: "recommended" }),
      text("line1", "Heading, first line"),
      text("line2", "Heading, second line"),
      text("line3", "Heading, last line (lighter)"),
      longText("text", "Text", { publishCheck: "recommended" }),
      list({
        key: "checks",
        label: "Checklist",
        help: "Only promise what you really do.",
        itemLabel: "point",
        maxItems: 6,
        publishCheck: "recommended",
        fields: [text("text", "Text")],
      }),
      text("button", "Button"),
      goesTo("buttonTarget", "Where the button goes"),
    ],
  },
  {
    key: "aboutCards",
    label: "About: floating cards",
    description: "The two small cards over the About photo, an example of a finished visit. They are decoration, so screen readers skip them.",
    hideable: true,
    fields: [
      text("noticeTitle", "Notice: heading"),
      text("noticeText", "Notice: text"),
      text("visitLabel", "Visit card: label"),
      text("visitTime", "Visit card: time"),
      text("visitHome", "Visit card: home"),
      text("room1", "Visit card: room 1"),
      text("room2", "Visit card: room 2"),
      text("room3", "Visit card: room 3"),
      text("room4", "Visit card: room 4"),
      text("teamLabel", "Visit card: team label"),
      text("teamNames", "Visit card: team names"),
      text("visitBar", "Visit card: bottom line"),
    ],
  },
  {
    key: "contact",
    label: "Contact section",
    description: "Your phone, email and hours are under Site settings, Contact information.",
    fields: [
      text("eyebrow", "Small label above the heading"),
      text("heading", "Heading"),
      text("headingAccent", "Highlighted end of the heading"),
      longText("text", "Text"),
      text("callLabel", "Label: call"),
      text("textLabel", "Label: text"),
      text("emailLabel", "Label: email"),
      text("hoursLabel", "Label: hours"),
    ],
  },
  {
    key: "map",
    label: "Service area map",
    hideable: true,
    fields: [
      text("place", "Place the map shows", { help: "Your town or city, e.g. Houston, TX.", publishCheck: "required" }),
      text("label", "Line under the map", { publishCheck: "required" }),
    ],
  },
  {
    key: "form",
    label: "Contact form",
    description:
      "Visitors pick General Question or one of your services. A service turns the form into a quote request, with its own wording. The service choices follow your services list.",
    fields: [
      text("titleQuestion", "Heading for a question"),
      text("titleQuote", "Heading for a quote"),
      text("topicsLabel", "Question above the choices"),
      text("generalTopic", "First choice"),
      text("nameLabel", "Name label"),
      text("phoneLabel", "Phone label"),
      text("emailLabel", "Email label"),
      text("quoteLabel", "Quote details heading"),
      text("zipLabel", "ZIP code label"),
      text("sizeLabel", "Size label"),
      text("sizeChoose", "Size: empty choice"),
      text("size1", "Size choice 1"),
      text("size2", "Size choice 2"),
      text("size3", "Size choice 3"),
      text("size4", "Size choice 4"),
      text("dateLabel", "Date label"),
      text("optional", "Word for optional fields"),
      text("frequencyLabel", "How often label"),
      text("often1", "How often choice 1"),
      text("often2", "How often choice 2"),
      text("often3", "How often choice 3"),
      text("often4", "How often choice 4"),
      text("messageQuestion", "Message label for a question"),
      text("messageQuote", "Message label for a quote"),
      text("buttonQuestion", "Button for a question"),
      text("buttonQuote", "Button for a quote"),
      text("successQuestion", "Thank-you heading for a question"),
      text("successQuote", "Thank-you heading for a quote"),
      longText("successText", "Thank-you message"),
      text("nameError", "Error: no name"),
      text("phoneError", "Error: no phone"),
      text("emailError", "Error: no email"),
      text("zipError", "Error: no ZIP code"),
      text("sizeError", "Error: no size"),
      text("messageError", "Error: no question"),
    ],
  },
];

// The Privacy Policy and Accessibility pages. The policy text describes what
// this template does (its form, map, dark mode …), which a customer can't
// change, so it stays fixed (a DRAFT waiting for Miguelle's approval,
// 2026-12-16). Who they are and how to reach them come from Site settings.
function textPage(dateKey: string, dateLabel: string): SectionSchema[] {
  return [
    {
      key: "seo",
      label: "Search engine listing",
      fields: [
        // Required (Miguelle, 2026-12-16): both start with "Your Business Name" and must carry the real one.
        text("title", "Page title", { help: "Put your business name in place of \"Your Business Name\".", publishCheck: "required" }),
        longText("description", "Short description", { help: "Put your business name in place of \"Your Business Name\".", publishCheck: "required" }),
      ],
    },
    {
      key: "page",
      label: "This page",
      description:
        "The rest of the text describes how this website works, so it stays as it is. Your business name, phone, email and service area are filled in from Site settings.",
      fields: [longText("intro", "Line under the heading"), text(dateKey, dateLabel)],
    },
  ];
}

export const schema: TemplateSchema = {
  site,
  pages: [
    { key: "home", label: "Home", path: "/", sections: home },
    { key: "privacy", label: "Privacy Policy", path: "/privacy-policy", sections: textPage("updated", "Last updated") },
    { key: "accessibility", label: "Accessibility", path: "/accessibility", sections: textPage("reviewed", "Last reviewed") },
  ],
};
