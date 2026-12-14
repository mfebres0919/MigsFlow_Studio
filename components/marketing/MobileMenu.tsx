"use client"; // it opens and closes, and knows which page is showing

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import {
  isCurrent,
  otherLinks,
  templateLinks,
} from "@/components/marketing/MarketingNavLinks";
import { showTemplateCategories } from "@/lib/industries";

// The menu on phones and tablets (below 1024px), working like migsflow.com's
// (Miguelle, 2026-11-29):
//   - A three-line button that turns into an X while the menu is open.
//   - The menu drops down full width under the header bar; each link is a
//     soft box, and the rows slide in one after another.
//   - "All templates" is a button: tapping it opens or closes its list
//     (All templates and each kind of business) right there in the menu.
//   - "Get started" sits at the bottom.
//   - It closes when a link is tapped, on a tap outside it, or on Escape
//     (the cursor goes back to the menu button).
//   - With reduce motion on, it opens and closes without sliding.
//   - A tall menu scrolls inside itself (data-lenis-prevent lets it, past the
//     smooth scrolling).
//
// Vanilla comparison: on migsflow.com this was main.js toggling an
// "is-open" class and aria-expanded. Here two pieces of state, "open" and
// "templatesOpen", decide what React draws, and aria-expanded follows them.

const row =
  "flex min-h-12 w-full items-center justify-between rounded-2xl border border-line bg-raised/60 px-4 text-base font-medium text-fg-muted transition-colors hover:bg-raised hover:text-fg aria-[current=page]:border-signal/40 aria-[current=page]:bg-signal/10 aria-[current=page]:text-fg";

export default function MobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const menuId = useId();
  const templatesId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // A new page: close the menu. (React's "adjust state when a value changes"
  // pattern: compare with the last address seen, during the render.)
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setTemplatesOpen(false);
  }

  // While open: a tap outside closes it, and Escape closes it.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      // The header bar (with this button) counts as inside.
      const header = wrapper.current?.closest("header");
      if (header && !header.contains(event.target as Node)) close();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      close();
      button.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function close() {
    setOpen(false);
    setTemplatesOpen(false);
  }

  const inTemplates = pathname?.startsWith("/templates") ?? false;
  // Each row slides in a little after the one above it (only while opening).
  const delays = [
    "delay-[60ms]",
    "delay-[100ms]",
    "delay-[140ms]",
    "delay-[180ms]",
    "delay-[220ms]",
  ];
  const rowMotion = (index: number) =>
    `transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none ${
      open
        ? `translate-y-0 opacity-100 ${delays[index] ?? ""}`
        : "-translate-y-2 opacity-0"
    }`;

  return (
    <div ref={wrapper} className="lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => (open ? close() : setOpen(true))}
        className="grid size-10 place-items-center rounded-full border border-line text-fg transition-colors hover:border-line-strong"
      >
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        {/* Three lines that turn into an X: the middle one fades, the others turn. */}
        <span aria-hidden="true" className="relative block h-3.5 w-5">
          {[
            open ? "top-1.5 rotate-45" : "top-0",
            open ? "top-1.5 scale-x-20 opacity-0" : "top-1.5",
            open ? "top-1.5 -rotate-45" : "top-3",
          ].map((place, index) => (
            <span
              key={index}
              className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition-[top,rotate,opacity,scale] duration-400 ease-in-out motion-reduce:transition-none ${place}`}
            />
          ))}
        </span>
      </button>

      {/* The panel: full width under the bar. "invisible" when closed also
          takes its links out of the Tab order and away from screen readers. */}
      <nav
        id={menuId}
        aria-label="Main"
        data-lenis-prevent
        className={`absolute inset-x-3 top-full z-40 mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-3xl border border-line bg-panel p-4 shadow-2xl shadow-accent/10 transition-[opacity,translate,visibility] duration-500 ease-out motion-reduce:transition-none sm:inset-x-6 dark:shadow-black/40 ${
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-3 opacity-0"
        }`}
      >
        <ul role="list" className="grid gap-2.5">
          <li className={rowMotion(0)}>
            {/* With categories hidden, "Templates" is a plain link (no list). */}
            {!showTemplateCategories ? (
              <Link
                href="/templates"
                onClick={close}
                aria-current={inTemplates ? "page" : undefined}
                className={row}
              >
                Templates
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  aria-expanded={templatesOpen}
                  aria-controls={templatesId}
                  onClick={() => setTemplatesOpen((current) => !current)}
                  data-current={inTemplates || undefined}
                  className={`${row} data-current:border-signal/40 data-current:bg-signal/10 data-current:text-fg`}
                >
                  All templates
                  <ChevronDown
                    aria-hidden="true"
                    className={`size-5 transition-transform duration-300 motion-reduce:transition-none ${templatesOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {/* The list under it: grid rows from 0 to its full height, so it slides open. */}
                <div
                  id={templatesId}
                  className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 motion-reduce:transition-none ${
                    templatesOpen
                      ? "visible grid-rows-[1fr] opacity-100"
                      : "invisible grid-rows-[0fr] opacity-0"
                  }`}
                >
                  {/* overflow-hidden on the outer box lets the grid row close fully;
                  the inner box is the soft panel the links sit in. */}
                  <div className="overflow-hidden">
                    <ul
                      role="list"
                      className="mt-2 grid gap-0.5 rounded-2xl border border-line bg-raised/40 p-1.5"
                    >
                      {templateLinks.map((item, index) => {
                        const current = isCurrent(item.href, pathname);
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={close}
                              aria-current={current ? "page" : undefined}
                              className="group flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-base text-fg-muted transition-colors hover:bg-panel hover:text-fg aria-[current=page]:bg-panel aria-[current=page]:font-medium aria-[current=page]:text-fg aria-[current=page]:shadow-sm"
                            >
                              {/* A small dot: brand blue for the page you're on. */}
                              <span
                                aria-hidden="true"
                                className={`size-1.5 shrink-0 rounded-full ${current ? "bg-signal" : "bg-line-strong"}`}
                              />
                              {/* The first link repeats the button's words, so it says "See all" instead. */}
                              <span className="flex-1">
                                {index === 0 ? "See all templates" : item.label}
                              </span>
                              <ChevronRight
                                aria-hidden="true"
                                className="size-4 text-fg-muted/60 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </>
            )}
          </li>

          {[...otherLinks, { href: "/login", label: "Log in" }].map(
            (item, index) => (
              <li key={item.href} className={rowMotion(index + 1)}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={
                    isCurrent(item.href, pathname) ? "page" : undefined
                  }
                  className={row}
                >
                  {item.label}
                </Link>
              </li>
            ),
          )}

          <li className={`mt-2 border-t border-line pt-4 ${rowMotion(4)}`}>
            <Link
              href="/signup"
              onClick={close}
              className="bg-brand-gradient flex min-h-12 items-center justify-center gap-2 rounded-full font-semibold text-white shadow-lg shadow-accent/30"
            >
              Get started
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
