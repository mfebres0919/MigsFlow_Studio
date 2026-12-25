// The rules every template follows. This file is the heart of the editing
// system: it describes WHAT a customer may change (the schema) and the shape
// their answers are stored in (the content).
//
// The idea in one line: a template is a design + a schema. The customer never
// touches the design. They only fill in the values the schema lists, and the
// template draws itself from those values.

import type { ComponentType, FormEvent, MouseEvent } from "react";

/* ---------- The values a customer can enter ---------- */

/** A picture: where the file is, and the words that describe it (alt text). */
export type ImageValue = { src: string; alt: string };

/** A button or link: the words shown, and where it goes ("/contact", "tel:…", "https://…"). */
export type LinkValue = { label: string; href: string };

/** One entry in a repeating list, e.g. one service or one review. "id" tells entries apart. */
export type ListItem = { id: string } & Record<string, string | ImageValue | LinkValue>;

/** Any single value in a website's content. */
export type FieldValue = string | ImageValue | LinkValue | ListItem[];

/** One section's values, by field name: { heading: "…", text: "…" }. */
export type SectionContent = Record<string, FieldValue>;

/**
 * Everything a customer has entered for one website.
 * - "site" holds what is shared by every page (business name, colors, phone …).
 * - "pages" holds each page's own sections.
 * A website stores this twice: once as its draft and once as its published copy.
 */
export type SiteContent = {
  site: Record<string, SectionContent>;
  pages: Record<string, Record<string, SectionContent>>;
  /**
   * The sections the customer has switched off, as "page/section" addresses
   * (e.g. "home/testimonials"). Only sections marked `hideable` in the schema
   * can be here. Missing or empty: everything shows. See templates/visibility.ts.
   */
  hidden?: string[];
};

/* ---------- The schema: which fields exist ---------- */

type FieldBase = {
  /** The name the value is stored under. Must match the content exactly. */
  key: string;
  /** What the customer sees above the input, in plain words. */
  label: string;
  /** An optional hint shown under the label. */
  help?: string;
  /**
   * Checked when the customer presses Publish. A new website starts with
   * placeholder content; this marks the fields where leaving the placeholder
   * in place would be a problem.
   * - "required": publishing is blocked until it is changed (contact details, reviews).
   * - "recommended": a warning is shown, but they may publish anyway.
   */
  publishCheck?: "required" | "recommended";
};

/** A field holding one value. The "type" decides which input the editor shows. */
export type SimpleField = FieldBase & {
  type: "text" | "longText" | "email" | "phone" | "url" | "image" | "color" | "font" | "link" | "choice";
  /** Images only: true when the picture may be left out (e.g. a logo). */
  optional?: boolean;
  /**
   * "choice" only: the answers to pick from, shown as a dropdown. The value
   * stored is the chosen option's value, e.g. a button's destination "#gallery"
   * (2026-12-16, so a button can only point at a real part of the page).
   */
  options?: { value: string; label: string }[];
  /**
   * "color" only: what the picked color must stay readable with. The editor
   * shows each check's warning while it fails (2026-12-20, for Clearline,
   * whose brand color carries black text). See templates/color.ts.
   */
  contrastChecks?: ContrastCheck[];
};

/**
 * One readability check for a color field: the picked color (or, with
 * mixWith, the shade the design makes from it) against a fixed color, which
 * must reach at least `min` contrast (4.5 for text, 3 for icons and large text).
 */
export type ContrastCheck = {
  /** The other color, e.g. the text that sits on the brand color: "#141414". */
  against: string;
  min: number;
  /**
   * Check a shade instead of the color itself, like CSS
   * color-mix(in srgb, <picked> <share × 100>%, <color>).
   */
  mixWith?: { color: string; share: number };
  /** Shown under the color picker while the check fails, in plain words. */
  warning: string;
};

/** A repeating list (services, reviews, opening hours). Each entry has the same small set of fields. */
export type ListField = FieldBase & {
  type: "list";
  /** What one entry is called, for buttons like "Add service". */
  itemLabel: string;
  /**
   * For publishCheck: judge the list as a whole, not row by row. For lists
   * whose sample rows can be real answers (opening hours: "Sunday: Closed"),
   * the list counts as the customer's own once any row is changed, added or
   * removed (Miguelle, 2026-11-29). Without it, every row still matching a
   * sample row is flagged (right for reviews, which must each be real).
   */
  checkWhole?: boolean;
  /** The most entries the design can hold without breaking. */
  maxItems: number;
  /**
   * True when the design has a set number of places for these (for example
   * exactly four steps). The entries can be edited but not added, removed or reordered.
   */
  fixed?: boolean;
  fields: SimpleField[];
};

export type Field = SimpleField | ListField;

/** A group of related fields, shown together in the editor. */
export type SectionSchema = {
  key: string;
  label: string;
  description?: string;
  fields: Field[];
  /**
   * True when the customer may switch this section off (Miguelle, 2026-11-23),
   * e.g. reviews or a photo gallery a new business does not have yet. Never
   * for the header, the top of the page or the contact details. Hiding keeps
   * what was typed, so switching it back on restores it.
   */
  hideable?: boolean;
};

/** One page of the website and the sections on it. */
export type PageSchema = {
  key: string;
  /** Shown in the editor's page selector and in the site's menu. */
  label: string;
  /** The page's address on the finished site: "/" or "/services". */
  path: string;
  sections: SectionSchema[];
};

export type TemplateSchema = {
  /** Site-wide sections, shared by every page. */
  site: SectionSchema[];
  pages: PageSchema[];
};

/* ---------- How a template is drawn ---------- */

/**
 * What the surrounding app does for the template. A template must work in
 * two places: inside Studio's preview, and later as a finished website with
 * no Studio around it. The host is how it stays unaware of which one it is in.
 */
export type TemplateHost = {
  /** Turns a link from the content into the real address to use. */
  hrefFor: (href: string) => string;
  /** Preview only: lets Studio switch pages without leaving the preview. */
  onNavigate?: (href: string, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Preview only: lets Studio stop the form from sending. */
  onFormSubmit?: (event: FormEvent<HTMLFormElement>) => void;
};

export type TemplateRenderProps = {
  content: SiteContent;
  /** Which page to draw, e.g. "home". */
  pageKey: string;
  host: TemplateHost;
};

/**
 * Everything Studio needs to know about one template.
 *
 * A template's design can be supplied in two ways ("kind"):
 * - "html": a hand-written HTML, CSS and JavaScript website kept in
 *   public/site-templates/<id>/. Studio shows the real page and fills it in through
 *   public/studio-bridge.js. This is how Miguelle builds templates.
 * - "react": a React component in templates/<id>/ (the first template,
 *   Fresh Start, was built this way).
 * The schema, the content and the editor work the same for both.
 */
export type TemplateDefinition = TemplateBasics & TemplateDesign;

type TemplateDesign =
  | {
      kind: "react";
      /** A function that turns content into a web page. */
      Component: ComponentType<TemplateRenderProps>;
    }
  | {
      kind: "html";
      /** The address of the template's home page, e.g. "/site-templates/your-template/index.html". */
      entry: string;
      /**
       * The template's other pages, one HTML file each, by page key (the keys
       * of schema.pages), e.g. { privacy: "/site-templates/your-template/privacy-policy/index.html" }.
       * Leave out for a one-page template. Added 2026-12-16 for the privacy
       * policy and accessibility pages every template has.
       */
      pageEntries?: Record<string, string>;
    };

type TemplateBasics = {
  id: string;
  schema: TemplateSchema;
  /** Realistic example content, used for previews. Fictional, and labeled as sample on screen. */
  sampleContent: SiteContent;
  /**
   * What a customer's website starts with after buying: obvious placeholders
   * ("Your Business Name") in place of the fictional details, so it is clear
   * what to replace. The publish checks compare a draft against this.
   */
  starterContent: SiteContent;
  /** Pictures that come with the template, offered in the editor's image fields. */
  stockImages: ImageValue[];
  /**
   * The address of the template's hero image: the big photo at the top of its
   * home page, e.g. "home/hero/image". Studio shows it as the website's
   * picture in "My websites" and on the Overview. Every template must name one.
   */
  heroImage: string;
};
