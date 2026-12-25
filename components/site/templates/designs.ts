// The designs on the Templates page, in order (Miguelle, 2026-12-24).
//
// The whole layout is built now, even though only two designs are ready:
// - "ready": a real Studio template. "id" is its id in lib/mock/templates.ts,
//   which also has its name and summary. Pictures: public/images/templates/<id>/
//   hero-desktop.webp (1600 x 1000) and hero-phone.webp (520 x 1127: the whole first screen, menu button included).
// - "coming": a design by MigsFlow that isn't a Studio template yet.
//   [PLACEHOLDER]: says "Coming soon" and has no buttons.
// - "scratch": the two general designs that belong to no trade, for people who
//   want to start from an empty page. [PLACEHOLDER]: Miguelle is still thinking
//   about how they look; the names are working names.
//
// A new picture needs a new file name, or visitors keep seeing the old one.
//
// When one is finished, change its entry to "ready". Nothing else on the
// page needs to change.

export type ReadyDesign = { id: string; sample: string; tint: string };
export type ComingDesign = { id: string; name: string; sample: string; phone: string; tint: string };
export type ScratchDesign = { id: string; name: string; summary: string; look: string };

export const ready: ReadyDesign[] = [
  { id: "cleaning-clearline", sample: "Shown as a cleaning company", tint: "bg-[#dff5dc]" },
  { id: "cleaning-brighthaven", sample: "Shown as a cleaning company", tint: "bg-[#dbe7ff]" },
];

export const coming: ComingDesign[] = [
  { id: "landscaping", name: "Evergrow", sample: "Shown as a landscaping company", phone: "/images/templates/coming/landscaping-hero-phone.webp", tint: "bg-[#e6edda]" },
  { id: "moving", name: "Bayou City", sample: "Shown as a moving company", phone: "/images/templates/coming/moving-hero-phone.webp", tint: "bg-[#fbe3e4]" },
];

export const scratch: ScratchDesign[] = [
  { id: "scratch-one", name: "From Scratch 1", summary: "No trade, just your words", look: "bg-[#eaf2ff] text-[#0b1020]" },
  { id: "scratch-two", name: "From Scratch 2", summary: "No trade, just your words", look: "bg-brand-gradient text-white" },
];
