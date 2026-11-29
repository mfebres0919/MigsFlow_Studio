// The pictures that show templates on Studio's public pages. They are made
// from screenshots by tools/make-template-pictures.py.

/**
 * The fan of tilted cards in the homepage hero (2026-11-29), left to
 * right. The middle one is the biggest and sits on top.
 */
export const fanTemplateIds = ["moving-haul", "nonprofit-ground", "cleaning-fresh", "moving-easy", "nonprofit-door"];

/**
 * A template's tall picture for the fan: the top of its home page at phone
 * size (390 × 540 screenshot at 2×, saved 480 × 664). Lives in
 * public/images/templates/<id>/fan.webp.
 */
export function templateFanImage(templateId: string): string {
  return `/images/templates/${templateId}/fan.webp`;
}

/**
 * A template's picture in the shop: a screenshot of the top of its home
 * page, so a buyer sees the real hero section, not just its photo
 * (Miguelle, 2026-11-23). Every template needs one: public/images/templates/<id>/card.webp.
 */
export function templateCardImage(templateId: string): string {
  return `/images/templates/${templateId}/card.webp`;
}
