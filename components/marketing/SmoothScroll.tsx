"use client"; // it listens to the mouse wheel and moves the page in the browser

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Smooth scrolling on the public pages (Miguelle, 2026-11-29), with Lenis,
// the same small library and the same feel as migsflow.com had (lerp 0.14).
// Each turn of the wheel glides to a stop instead of jumping.
//
// - Public pages only (app/(public)/layout.tsx): the dashboard and editor
//   keep the browser's own scrolling, which suits forms and long lists.
// - Off for anyone whose device asks for reduced motion: they get normal
//   scrolling. (Phones and tablets keep their own touch scrolling anyway.)
// - Menus and boxes that scroll on their own still scroll normally
//   (allowNestedScroll), and "#section" links glide too (anchors).
//
// Note for later: on migsflow.com the site felt slow and Lenis was removed,
// though the real cause was blur effects. If Studio's public pages ever feel
// sluggish to scroll, check for blur or heavy animation first.
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.14, anchors: true, allowNestedScroll: true, autoRaf: true });
    return () => lenis.destroy();
  }, []);
  return null;
}
