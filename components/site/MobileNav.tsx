"use client"; // opening and closing the menu needs the browser

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";
import type { HeaderLink } from "@/components/site/HeaderNav";

// The phone and tablet menu of the new header (components/site/SiteHeader.tsx).
// A button opens a panel that unrolls smoothly under the header.
// - The icon is three lines that turn into an X: the outer two slide to the
//   middle, then cross, while the middle one shrinks away. Closing plays it
//   backwards (Miguelle, 2026-12-24: it used to jump).
// - The panel unrolls from the top, and its links rise in one after another.
// - Escape, choosing a link, or pressing anywhere else closes it. Escape
//   also puts the cursor back on the button.
// - While closed it is "invisible", so its links can't be reached with Tab.
// - With reduced motion everything changes at once, with no movement.

// One line of the icon. The transition is spelled out ("slide", then "turn")
// so the two steps can wait for each other.
const line = "absolute left-0 h-0.5 w-5 rounded-full bg-current motion-reduce:transition-none";
const opening = "[transition:translate_220ms_ease-in-out,rotate_380ms_cubic-bezier(0.34,1.56,0.64,1)_200ms]";
const closing = "[transition:translate_260ms_ease-in-out_200ms,rotate_220ms_ease-in-out]";

// How long each row waits before it rises in. Written out in full because
// Tailwind finds classes by reading this file as text.
const waits = ["delay-150", "delay-220", "delay-290", "delay-360", "delay-430", "delay-500", "delay-570"];

export default function MobileNav({ links }: { links: HeaderLink[] }) {
  // useState: a value the component remembers. Changing it redraws the menu.
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Listen for Escape and outside presses only while the menu is open.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const close = () => setOpen(false);
  const rows = [...links, { href: "/login", label: "Log in" }];
  const step = open ? opening : closing;

  // Rows rise in one after another; on closing they all leave together, at once.
  const rise = (index: number) =>
    `transition-[translate,opacity] ease-out motion-reduce:transition-none ${
      open ? `translate-y-0 opacity-100 duration-500 ${waits[Math.min(index, waits.length - 1)]}` : "translate-y-4 opacity-0 duration-200"
    }`;

  return (
    <div ref={box} className="lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        // Square to circle on scroll: 1.375rem is exactly half the button, a true circle. Not
        // "rounded-full": that is a near-endless number, so the corners jumped round at once.
        // The brand gradient with white lines (Miguelle); a deeper blue rises on hover, like the main buttons.
        className="bg-brand-gradient relative isolate grid size-11 place-items-center overflow-hidden rounded-control text-white transition-[border-radius] duration-700 ease-in-out group-data-scrolled/header:rounded-[1.375rem] motion-reduce:transition-none after:absolute after:inset-0 after:-z-10 after:origin-bottom after:scale-y-0 after:bg-[#08218f] after:transition-transform after:duration-700 after:ease-in-out hover:after:scale-y-100 motion-reduce:after:transition-none"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <span aria-hidden="true" className="relative block h-3.5 w-5">
          <span className={`${line} ${step} top-0 ${open ? "translate-y-1.5 rotate-45" : ""}`} />
          <span
            className={`${line} top-1.5 transition-[scale] duration-200 ease-in-out ${open ? "scale-x-0" : "scale-x-100 delay-200"}`}
          />
          <span className={`${line} ${step} top-3 ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
        </span>
      </button>

      {/* The unrolling: a grid row that grows from no height (0fr) to the
          height of what's inside (1fr). The inner box hides what doesn't fit yet. */}
      <div
        id={panelId}
        className={`absolute inset-x-0 top-full mt-2 grid transition-[grid-template-rows,visibility] ease-[cubic-bezier(0.5,0,0.15,1)] motion-reduce:transition-none ${
          open ? "visible grid-rows-[1fr] duration-700" : "invisible grid-rows-[0fr] duration-500"
        }`}
      >
        <div
          className={`min-h-0 overflow-hidden rounded-2xl bg-ink transition-shadow duration-400 motion-reduce:transition-none ${
            open ? "shadow-[0_0_0_1px_var(--color-line),0_18px_40px_-18px_rgb(11_16_32/0.28)]" : "shadow-none"
          }`}
        >
          <div className="px-5 pt-1 pb-5">
            <ul role="list">
              {rows.map((link, index) => (
                <li key={link.href} className={`border-b border-line ${rise(index)}`}>
                  <Link href={link.href} onClick={close} className="flex min-h-13 items-center text-lg font-medium">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className={`mt-5 grid ${rise(rows.length)}`}>
              <Button look="site" href="/signup">
                Get started
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
