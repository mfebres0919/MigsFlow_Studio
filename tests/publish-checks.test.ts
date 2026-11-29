// Automatic checks for the "before you publish" list (templates/publish-checks.ts). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { findPublishIssues } from "../templates/publish-checks.ts";
import type { SiteContent, TemplateDefinition } from "../templates/types.ts";

// A tiny made-up template: opening hours (judged as a whole) and reviews (judged one by one).
const starter = {
  site: { hours: { items: [{ id: "h1", days: "Monday to Friday", hours: "9 to 5" }, { id: "h2", days: "Saturday and Sunday", hours: "Closed" }] } },
  pages: { home: { reviews: { items: [{ id: "r1", quote: "Sample review", name: "Sample" }] } } },
} as unknown as SiteContent;

const template = {
  kind: "html",
  entry: "/x.html",
  starterContent: starter,
  schema: {
    site: [{ key: "hours", label: "Business hours", fields: [{ key: "items", label: "Opening hours", type: "list", itemLabel: "row", checkWhole: true, publishCheck: "recommended", fields: [] }] }],
    pages: [{ key: "home", label: "Home", sections: [{ key: "reviews", label: "Reviews", fields: [{ key: "items", label: "Reviews", type: "list", itemLabel: "review", publishCheck: "required", fields: [] }] }] }],
  },
} as unknown as TemplateDefinition;

const withHours = (items: unknown) => {
  const copy = structuredClone(starter) as unknown as { site: { hours: { items: unknown } } };
  copy.site.hours.items = items;
  return copy as unknown as SiteContent;
};

test("untouched sample hours are flagged, with the field's address", () => {
  const hours = findPublishIssues(template, starter).find((issue) => issue.sectionKey === "hours");
  assert.ok(hours);
  assert.equal(hours.path, "site/hours/items");
  assert.equal(hours.level, "recommended");
});

test("changing one row of the hours clears the flag, even if Saturday and Sunday stay Closed", () => {
  const content = withHours([
    { id: "h1", days: "Monday to Friday", hours: "8 to 6" },
    { id: "h2", days: "Saturday and Sunday", hours: "Closed" },
  ]);
  assert.equal(findPublishIssues(template, content).some((issue) => issue.sectionKey === "hours"), false);
});

test("removing or adding a row of hours also counts as changed", () => {
  assert.equal(findPublishIssues(template, withHours([{ id: "h1", days: "Monday to Friday", hours: "9 to 5" }])).some((i) => i.sectionKey === "hours"), false);
});

test("sample reviews are still flagged one by one (they must be real)", () => {
  const reviews = findPublishIssues(template, starter).find((issue) => issue.sectionKey === "reviews");
  assert.ok(reviews);
  assert.equal(reviews.level, "required");
  assert.equal(reviews.path, "home/reviews/items");
});
