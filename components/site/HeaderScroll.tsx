"use client"; // it watches the page's scroll position in the browser

import { useEffect } from "react";

// Tells the new header (components/site/SiteHeader.tsx) whether the page
// has been scrolled. At the very top the header is flat, with no box around
// it; a little way down, this adds "data-scrolled" to the <header> and the
// header's own classes draw the floating bar behind its contents.
//
// It draws nothing itself. Without JavaScript the header simply stays flat.

export default function HeaderScroll() {
  useEffect(() => {
    const header = document.querySelector("[data-site-header]");
    if (!header) return;
    const update = () => header.toggleAttribute("data-scrolled", window.scrollY > 16);
    update();
    // "passive" promises the browser we won't block scrolling, which keeps it smooth.
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return null;
}
