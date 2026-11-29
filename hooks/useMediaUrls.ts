"use client";

import { useEffect, useMemo, useState } from "react";
import { mediaIdFrom } from "@/lib/media/ref";

// Turns "media:…" references into addresses an <img> can show.
//
// Since Milestone 3.4 every uploaded picture has one simple address on
// Studio's own site: /media/<id> (app/media/[id]/route.ts checks who is
// asking, then sends the browser to the private file). So this no longer
// reads pictures itself; it only builds that address.
//
// After a picture is replaced, its address gets a new "?v=" number, so the
// browser fetches the new picture instead of showing the one it remembered.

// How many times each picture has been replaced during this visit.
const versions = new Map<string, number>();
// Every component currently using the hook, told to redraw after a replace.
const listeners = new Set<() => void>();

/** Call after a picture is replaced or deleted, so it's fetched fresh everywhere. */
export function forgetMediaUrl(id: string) {
  versions.set(id, (versions.get(id) ?? 0) + 1);
  listeners.forEach((redraw) => redraw());
}

/** The address of an uploaded picture. */
export function mediaUrl(id: string): string {
  const version = versions.get(id);
  return version ? `/media/${id}?v=${version}` : `/media/${id}`;
}

/** Makes the "reference → address" function. "round" only marks which redraw it belongs to. */
function resolverFor(round: number) {
  void round;
  return (src: string) => {
    const id = mediaIdFrom(src);
    return id ? mediaUrl(id) : src;
  };
}

/**
 * @param ids Kept so callers don't change; the addresses no longer need loading.
 * @returns resolve(src): the address for a "media:…" reference, or the src
 *   unchanged if it is an ordinary address.
 */
export function useMediaUrls(ids?: string[]): (src: string) => string {
  void ids; // not needed any more (see above)
  // Changing this number makes components using the hook redraw after a replace.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const redraw = () => setVersion((count) => count + 1);
    listeners.add(redraw);
    return () => {
      listeners.delete(redraw);
    };
  }, []);

  // A new function after each replace, so anything drawn with it redraws.
  return useMemo(() => resolverFor(version), [version]);
}
