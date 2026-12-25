"use client"; // it listens for clicks

import { useRouter } from "next/navigation";

// A picture that opens a page when it is clicked. Only a shortcut for mouse
// and touch: right above it there is always a real button to the same page,
// for keyboards and screen readers. It is deliberately not a second link:
// two links in a row to one address are read out twice, and accessibility
// checkers warn about it (Miguelle, 2026-12-24).
export default function PictureShortcut({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <div aria-hidden="true" onClick={() => router.push(href)} className={`cursor-pointer ${className}`}>
      {children}
    </div>
  );
}
