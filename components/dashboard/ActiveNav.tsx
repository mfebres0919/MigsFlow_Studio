"use client"; // usePathname only works in the browser-side part of React

import { usePathname } from "next/navigation";
import NavList from "@/components/dashboard/NavList";
import { accountItems, navItems } from "@/lib/navigation";

// Reads the current address and passes it to NavList so the right link is
// highlighted. This is the only part of the sidebar that needs "use client";
// keeping it this small keeps the JavaScript sent to the browser small.
// (Vanilla version: compare location.pathname to each link's href on load.)
//
// "group" is a word, not the list itself: the server can hand a browser-side
// component plain words and numbers, but not the menu's icons (they are
// functions). So the list is looked up here, in the browser. (Fix for the
// "Only plain objects can be passed to Client Components" error, 2026-11-29.)
export default function ActiveNav({ group = "main" }: { group?: "main" | "account" }) {
  const pathname = usePathname();
  return <NavList pathname={pathname} items={group === "account" ? accountItems : navItems} />;
}
