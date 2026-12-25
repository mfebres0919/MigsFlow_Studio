import type { ListField, SectionSchema, SimpleField, TemplateSchema } from "@/templates/types";

// Everything a customer may change in the Clearline template. Every address
// here ("home" + section key + field key) matches a marker in
// public/site-templates/cleaning-clearline/ (index.html and the two text pages),
// added by tools/mark-clearline.py.
//
// Built 2026-12-20 from Miguelle's hand-off notes
// (Studio_Templates/cleaning/cleaning-clearline/documentation/studio-handoff.md).

const text = (key: string, label: string, extra: Partial<SimpleField> = {}): SimpleField => ({ key, label, type: "text", ...extra });
const longText = (key: string, label: string, extra: Partial<SimpleField> = {}): SimpleField => ({ key, label, type: "longText", ...extra });

// Where a button goes: only a part of the home page, picked from a list, so a
// button can never point nowhere (as in Bright Haven).
const destinations = [
  { value: "#services", label: "Services section" },
  { value: "#about", label: "About section" },
  { value: "#gallery", label: "Gallery section" },
  { value: "#contact", label: "Contact section (the form)" },
];
const goesTo = (key: string, label = "Where it goes"): SimpleField => ({
  key,
  label,
  type: "choice",
  options: destinations,
  help: "If you switch off the gallery, don't send a button there.",
});

// A list the customer can add to and remove from (studio-bridge.js "Lists").
function list(field: Omit<ListField, "type">): ListField {
  return { ...field, type: "list" };
}

const site: SectionSchema[] = [
  {
    key: "business",
    label: "Business details",
    fields: [
      text("name", "Business name", { help: "Your full name, as on your paperwork. Shown in the copyright line and on the Privacy Policy and Accessibility pages.", publishCheck: "required" }),
      { key: "logo", label: "Your logo", type: "image", optional: true, help: "Optional. Replaces the green house icon. If your logo already shows your name, empty the line below." },
      text("logoName", "Name beside the logo", { help: "For example: Clearline. Leave empty to show only your logo.", publishCheck: "recommended" }),
    ],
  },
  {
    key: "brand",
    label: "Color",
    description: "Buttons, highlights, icons and the dark green cards (services, contact details, footer) all follow this one color.",
    fields: [
      {
        key: "accent",
        label: "Brand color",
        type: "color",
        help: "Pick a bright, fairly light color: black text sits on it.",
        // Miguelle, 2026-12-20: the color carries black text, so warn about dark picks.
        // The second check catches very pale picks, whose darker shade (65% of the
        // color mixed with black, --color-accent-deep) is used for small icons on white.
        contrastChecks: [
          {
            against: "#141414",
            min: 4.5,
            warning: "This color is too dark for the black text on it (buttons, the menu highlight, icon circles). Pick a lighter, brighter color.",
          },
          {
            against: "#ffffff",
            mixWith: { color: "#000000", share: 0.65 },
            min: 3,
            warning: "This color is very pale. Small icons on white use a darker version of it, and they'd be hard to see. Pick a slightly stronger color.",
          },
        ],
      },
    ],
  },
  {
    key: "contact",
    label: "Contact information",
    description: "Shown in the top bar, the phone menu, the contact section and the footer, and on the Privacy Policy and Accessibility pages.",
    fields: [
      { key: "phone", label: "Phone number", type: "phone", help: "Used for both calls and texts.", publishCheck: "required" },
      { key: "email", label: "Email address", type: "email", publishCheck: "required" },
      text("area", "Service area", { help: "Shown after the word \"Serving\", for example: the Houston area.", publishCheck: "required" }),
      list({
        key: "hours",
        label: "Opening hours",
        help: "One row per day or group of days. Shown in the contact section and the footer.",
        itemLabel: "row",
        maxItems: 7,
        checkWhole: true,
        publishCheck: "recommended",
        fields: [
          text("days", "Days", { help: "For example: Mon – Fri." }),
          text("time", "Hours", { help: "For example: 8:00 am – 6:00 pm, or Closed." }),
          {
            key: "state",
            label: "Style",
            type: "choice",
            options: [
              { value: "open", label: "Open" },
              { value: "closed", label: "Closed (shown in your color)" },
            ],
          },
        ],
      }),
    ],
  },
  {
    key: "social",
    label: "Social media",
    description: "The icons in the top bar, the phone menu and the footer.",
    fields: [
      { key: "facebook", label: "Facebook page", type: "url", help: "Paste the address of your page. Leave empty to hide the icon." },
      { key: "instagram", label: "Instagram profile", type: "url", help: "Leave empty to hide the icon." },
      { key: "tiktok", label: "TikTok profile", type: "url", help: "Leave empty to hide the icon." },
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
    description: "The footer's list of services follows your services.",
    fields: [longText("text", "Short description", { help: "A sentence or two about your business, under the logo.", publishCheck: "required" })],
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
    description: "The thin dark bar above the menu with your phone, email and social media icons. They're set under Site settings.",
    hideable: true,
    fields: [],
  },
  {
    key: "hero",
    label: "Hero section",
    description: "The first thing visitors see: the big heading, buttons and photo.",
    fields: [
      text("pillBold", "Label above the heading: bold part"),
      text("pillText", "Label above the heading: rest"),
      text("headingBold", "Heading: first part (bold)"),
      text("headingMark", "Heading: highlighted word", { help: "Shown on a bar in your color." }),
      text("headingLight", "Heading: last part"),
      longText("text", "Text", { publishCheck: "recommended" }),
      text("primaryButton", "Main button"),
      goesTo("primaryTarget", "Where the main button goes"),
      text("secondaryButton", "Second link"),
      goesTo("secondaryTarget", "Where the second link goes"),
      list({
        key: "checks",
        label: "Checklist",
        help: "Only promise what is true for your business. Remove them all to hide the list.",
        itemLabel: "point",
        maxItems: 4,
        publishCheck: "recommended",
        fields: [text("text", "Text")],
      }),
      {
        key: "image",
        label: "Photo",
        type: "image",
        help: "Works best as a cut-out photo of a person on a see-through background (a PNG or WebP), so the shapes behind it show.",
        publishCheck: "recommended",
      },
    ],
  },
  {
    key: "heroBadges",
    label: "Hero: floating labels",
    description: "The two small labels beside the hero photo. They are decoration, so screen readers skip them: repeat two of your checklist points.",
    hideable: true,
    fields: [text("badge1", "First label", { publishCheck: "recommended" }), text("badge2", "Second label", { publishCheck: "recommended" })],
  },
  {
    key: "services",
    label: "Services section",
    description: "Each service gets a card here, its own choice in the contact form and a line in the footer.",
    fields: [
      text("eyebrow", "Small label above the heading"),
      text("heading", "Heading"),
      longText("text", "Text"),
      list({
        key: "items",
        label: "Your services",
        itemLabel: "service",
        maxItems: 8,
        publishCheck: "recommended",
        fields: [
          text("title", "Service name", { help: "Shown on its card, in the contact form and in the footer." }),
          { key: "image", label: "Photo", type: "image" },
          {
            key: "icon",
            label: "Icon",
            type: "choice",
            options: [
              { value: "building", label: "Office building" },
              { value: "house", label: "House" },
              { value: "spray", label: "Spray bottle" },
              { value: "box", label: "Moving box" },
            ],
          },
          longText("text", "Short description"),
          text("link", "Link text", { help: "Opens the contact form with this service picked." }),
        ],
      }),
    ],
  },
  {
    key: "about",
    label: "About section",
    fields: [
      { key: "imageMain", label: "Large photo", type: "image", publishCheck: "recommended" },
      { key: "imageSmall", label: "Small photo", type: "image" },
      text("eyebrow", "Small label above the heading"),
      text("heading", "Heading"),
      text("headingAccent", "Highlighted end of the heading"),
      longText("text1", "First paragraph", { publishCheck: "recommended" }),
      longText("text2", "Second paragraph", { help: "Leave empty to show only one." }),
      list({
        key: "trust",
        label: "Promises",
        help: "Only promise what you really do.",
        itemLabel: "promise",
        maxItems: 4,
        publishCheck: "recommended",
        fields: [text("title", "Title"), text("text", "Short line")],
      }),
      text("primaryButton", "Main button"),
      goesTo("primaryTarget", "Where the main button goes"),
      text("secondaryButton", "Second link"),
      goesTo("secondaryTarget", "Where the second link goes"),
    ],
  },
  {
    key: "aboutTag",
    label: "About: label on the photo",
    description: "The small label on the large About photo. It is decoration, so screen readers skip it: repeat your first promise.",
    hideable: true,
    fields: [text("text", "Label", { publishCheck: "recommended" })],
  },
  {
    key: "gallery",
    label: "Gallery section",
    description: "Photos of your work. Visitors can tap one to see it larger. Switch this off if you don't have your own photos yet.",
    hideable: true,
    fields: [
      text("eyebrow", "Small label above the heading"),
      text("heading", "Heading"),
      longText("text", "Text"),
      list({
        key: "photos",
        label: "Photos",
        help: "Only use photos of your own work. The grid fills itself in; try different shapes to see what fits.",
        itemLabel: "photo",
        maxItems: 9,
        publishCheck: "required",
        fields: [
          { key: "image", label: "Photo", type: "image" },
          text("tag", "Label on the photo", { help: "For example: Bathrooms." }),
          {
            key: "shape",
            label: "Shape",
            type: "choice",
            options: [
              { value: "tall", label: "Tall" },
              { value: "wide", label: "Wide" },
              { value: "big", label: "Big square" },
              { value: "small", label: "Small square" },
            ],
          },
        ],
      }),
      text("ctaText", "Line under the photos"),
      text("button", "Button"),
      goesTo("buttonTarget", "Where the button goes"),
    ],
  },
  {
    key: "contact",
    label: "Contact section",
    description: "Your phone, email and opening hours are under Site settings, Contact information.",
    fields: [
      text("heading", "Heading"),
      text("headingAccent", "Highlighted end of the heading"),
      longText("text", "Text"),
      text("pill", "Details card: small label"),
      text("cardTitle", "Details card: heading"),
      text("cardTitleAccent", "Details card: highlighted end of the heading"),
      text("textLabel", "Text-message link", { help: "For example: Text us. Also used in the footer." }),
      text("teamTitle", "Details card: bottom line, bold part"),
      text("teamText", "Details card: bottom line, rest"),
    ],
  },
  {
    key: "contactPhoto",
    label: "Contact: photo card",
    hideable: true,
    fields: [
      { key: "image", label: "Photo", type: "image", publishCheck: "recommended" },
      text("tagText", "Label on the photo: first part"),
      text("tagBold", "Label on the photo: bold part"),
    ],
  },
  {
    key: "form",
    label: "Contact form",
    description:
      "Visitors pick General Question or one of your services. A service turns the form into a quote request, with its own wording. The service choices follow your services list.",
    fields: [
      text("topicsLabel", "Question above the choices"),
      text("generalTopic", "First choice"),
      text("nameLabel", "Name label"),
      text("emailLabel", "Email label"),
      text("phoneLabel", "Phone label"),
      text("optional", "Word for optional fields"),
      text("zipLabel", "ZIP code label"),
      text("sizeLabel", "Size label"),
      text("sizeChoose", "Size: empty choice"),
      text("size1", "Size choice 1"),
      text("size2", "Size choice 2"),
      text("size3", "Size choice 3"),
      text("size4", "Size choice 4"),
      text("frequencyLabel", "How often label"),
      text("often1", "How often choice 1"),
      text("often2", "How often choice 2"),
      text("often3", "How often choice 3"),
      text("often4", "How often choice 4"),
      text("messageQuestion", "Message label for a question"),
      text("messageQuote", "Message label for a quote"),
      text("buttonQuestion", "Button for a question"),
      text("buttonQuote", "Button for a quote"),
      text("note", "Note beside the button"),
      text("successQuestion", "Thank-you heading for a question"),
      text("successQuote", "Thank-you heading for a quote"),
      longText("successText", "Thank-you message"),
      text("nameError", "Error: no name"),
      text("emailError", "Error: no email"),
      text("zipError", "Error: no ZIP code"),
      text("sizeError", "Error: no size"),
      text("messageError", "Error: no question"),
    ],
  },
];

// The Privacy Policy and Accessibility pages. The policy text describes what
// this template does (its form, no map, no cookies …), which a customer can't
// change, so it stays fixed (a DRAFT waiting for Miguelle's approval,
// 2026-12-20). Who they are and how to reach them come from Site settings.
function textPage(dateKey: string, dateLabel: string): SectionSchema[] {
  return [
    {
      key: "seo",
      label: "Search engine listing",
      fields: [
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
