"use client"; // marking the current page and following the pointer both need the browser

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// The links in the middle of the new header, on screens 1024px and up.
//
// One pair of MigsFlow's slanted strokes ("flow-mark", app/globals.css) is
// shared by all the links. It appears beside the link you point at (or reach
// with the Tab key), slides along to the next one as you move, and goes back
// to the current page's link when you leave, or fades out if this page isn't
// in the list. Each link keeps an empty space for it, so nothing shifts.

export type HeaderLink = { href: string; label: string };

export default function HeaderNav({ links }: { links: HeaderLink[] }) {
  const pathname = usePathname();
  // Refs: direct handles on two elements of the page, the list and the mark.
  const list = useRef<HTMLUListElement>(null);
  const strokes = useRef<HTMLSpanElement>(null);

  const moveTo = useCallback((link: HTMLElement | null) => {
    const mark = strokes.current;
    if (!mark) return;
    if (!link) {
      mark.removeAttribute("data-shown");
      return;
    }
    const place = () => mark.style.setProperty("translate", `${link.offsetLeft + 12}px 0`);
    if (mark.hasAttribute("data-shown")) {
      place(); // already visible: slide across
    } else {
      // Not visible yet: jump to the link first, then fade in there.
      mark.style.setProperty("transition", "none");
      place();
      void mark.offsetWidth; // makes the browser apply the jump before the fade starts
      mark.style.removeProperty("transition");
      mark.setAttribute("data-shown", "");
    }
  }, []);

  const rest = useCallback(() => {
    moveTo(list.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null);
  }, [moveTo]);

  // On arriving at a page, rest beside its link.
  useEffect(rest, [pathname, rest]);

  return (
    <ul ref={list} role="list" className="relative flex items-center gap-1" onPointerLeave={rest} onBlur={rest}>
      {links.map((link) => (
        // "static" (no "relative" on the items) lets offsetLeft measure from the whole list.
        <li key={link.href}>
          <Link
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
            onPointerEnter={(event) => moveTo(event.currentTarget)}
            onFocus={(event) => moveTo(event.currentTarget)}
            className="flex h-10 items-center pr-3.5 pl-7 text-[0.9375rem] font-medium text-fg-muted transition-colors duration-300 hover:text-fg aria-[current=page]:text-fg"
          >
            {link.label}
          </Link>
        </li>
      ))}
      <li aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 flex items-center">
        <span
          ref={strokes}
          className="flow-mark text-[0.9375rem] opacity-0 transition-[opacity,translate] duration-500 ease-out data-shown:opacity-100 motion-reduce:transition-none"
        />
      </li>
    </ul>
  );
}
