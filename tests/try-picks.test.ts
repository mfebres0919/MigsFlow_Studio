// The homepage demo's choices, carried into a new practice website. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyPicks, parsePicks, type TryPicks } from "../lib/try-picks.ts";
import { contentMatchesSchema } from "../templates/validate.ts";
import type { SiteContent, TemplateSchema } from "../templates/types.ts";

const names = ["Your Business Name", "Your Business"];
const load = async (id: string) => ({
  ...((await import(`../templates/${id}/content.ts`)) as { starterContent: SiteContent }),
  ...((await import(`../templates/${id}/schema.ts`)) as { schema: TemplateSchema }),
});
const picks = (templateId: string, brand: Record<string, string>): TryPicks => ({
  templateId,
  name: 'Maria\'s "Best" \\ Clean',
  headline: "A home that feels new",
  brand,
});

test("the choices land in each template's own fields, and the content stays valid", async () => {
  for (const [id, brand] of [
    ["cleaning-clearline", { accent: "#38bdf8" }],
    ["cleaning-brighthaven", { primary: "#0b7a75", accent: "#4fd8c4", navy: "#063b3a" }],
  ] as const) {
    const { starterContent, schema } = await load(id);
    const before = JSON.stringify(starterContent);
    const chosen = picks(id, brand);
    const result = applyPicks(starterContent, chosen, names);
    assert.equal(result.site.business.name, chosen.name);
    assert.ok(!JSON.stringify(result).includes("Your Business"));
    for (const [key, value] of Object.entries(brand)) assert.equal(result.site.brand[key], value);
    const hero = result.pages.home.hero;
    const words = [hero.headingBold, hero.headingMark, hero.headingLight, hero.heading, hero.headingAccent].filter(Boolean).join(" ");
    assert.equal(words, chosen.headline);
    assert.ok(contentMatchesSchema(schema, result));
    assert.equal(JSON.stringify(starterContent), before, "the original must not change");
  }
});

test("empty choices keep the template's own words", async () => {
  const { starterContent } = await load("cleaning-clearline");
  const same = applyPicks(starterContent, { templateId: "cleaning-clearline", name: " ", headline: "", brand: {} }, names);
  assert.deepEqual(same, starterContent);
});

test("saved choices are refused when old, for another template, or tampered with", () => {
  const now = 1_000_000_000;
  const save = (extra: object) => JSON.stringify({ ...picks("cleaning-clearline", { accent: "#38bdf8" }), savedAt: now, ...extra });
  assert.ok(parsePicks(save({}), "cleaning-clearline", now + 1000));
  assert.equal(parsePicks(save({}), "cleaning-brighthaven", now), null);
  assert.equal(parsePicks(save({}), "cleaning-clearline", now + 25 * 60 * 60 * 1000), null);
  assert.equal(parsePicks("not json", "cleaning-clearline", now), null);
  assert.equal(parsePicks(null, "cleaning-clearline", now), null);
  assert.deepEqual(parsePicks(save({ brand: { accent: "red;}" } }), "cleaning-clearline", now)?.brand, {});
});
