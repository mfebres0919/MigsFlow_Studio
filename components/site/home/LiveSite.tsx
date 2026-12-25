"use client"; // it loads a real website in the page and talks to it

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { TryColor, TryDesign } from "@/components/site/home/try-it-designs";
import { isStudioMessage, type EditorMessage } from "@/lib/preview-messages";
import { applyPicks } from "@/lib/try-picks";
import type { SiteContent } from "@/templates/types";

// The website in "How it works": the real template, not a picture of it. It
// runs in an <iframe> (a page within the page) and gets its words and colors
// through the same messages Studio's editor sends (public/studio-bridge.js).
//
// - It loads only when the section comes near the screen. Until it is ready,
//   a picture of the design stands in its place.
// - It is drawn at a real computer's width (or a real phone's, on narrow
//   screens) and shrunk to fit, so it looks as it would on that device.
// - On phones its whole first screen is drawn (390 x 960). While "touring" it
//   glides from the top of that to the bottom, so the photo at the end of
//   Clearline's first screen is seen too (Miguelle).
// - Only its first screen shows, and it can't be clicked, scrolled or reached
//   with the Tab key: the controls beside it do the changing.

const COMPUTER = 1280;
const PHONE = 390;
const PHONE_SCREEN = 960; // how tall a design's first screen is on a phone

type LiveSiteProps = {
  design: TryDesign;
  color: TryColor;
  /** What the visitor typed; empty shows the template's own. */
  name: string;
  headline: string;
  /** True while the finished website is being shown off on a phone or tablet. */
  touring?: boolean;
};

export default function LiveSite({ design, color, name, headline, touring = false }: LiveSiteProps) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  // Notice when the section is about to come on screen.
  useEffect(() => {
    if (!box.current) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        watcher.disconnect();
      },
      { rootMargin: "500px" },
    );
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, []);

  // Work out how much to shrink the website, now and whenever the box changes size.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const fit = () => {
      // By the size of the window, not of this box: the box shrinks after the
      // reveal, and the website must not switch layout half way.
      const phone = window.innerWidth < 560;
      const width = phone ? PHONE : COMPUTER;
      const scale = element.clientWidth / width;
      const height = phone ? PHONE_SCREEN : Math.max(800, Math.ceil(element.clientHeight / scale));
      element.style.setProperty("--site-width", `${width}px`);
      element.style.setProperty("--site-height", `${height}px`);
      element.style.setProperty("--site-tour", `${Math.min(0, Math.round(element.clientHeight - height * scale))}px`);
      element.style.setProperty("--site-scale", String(scale));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      role="img"
      aria-label={`The ${design.name} website, with the name ${name || design.sampleName} and the color ${color.name.toLowerCase()}`}
      data-touring={touring ? "" : undefined}
      className="showcase-frame relative h-full w-full overflow-hidden rounded-lg bg-soft lg:min-h-[33rem]"
    >
      {/* key: a new design gets a brand new frame, so the browser's Back button isn't filled with old ones. */}
      <Frame key={design.id} design={design} color={color} name={name} headline={headline} near={near} />
    </div>
  );
}

function Frame({ design, color, name, headline, near }: Omit<LiveSiteProps, "touring"> & { near: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [content, setContent] = useState<SiteContent | null>(null);
  const [ready, setReady] = useState(false);
  const [shown, setShown] = useState(false);

  // The template's sample wording, fetched once the section is near.
  useEffect(() => {
    if (!near) return;
    let current = true;
    design.content().then((loaded) => current && setContent(loaded));
    return () => {
      current = false;
    };
  }, [near, design]);

  // The template says when it can take its content.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (isStudioMessage(event.data) && event.data.type === "studio:ready") setReady(true);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Send the content: when the template is ready, and after every change.
  useEffect(() => {
    if (!ready || !content) return;
    const next = applyPicks(content, { templateId: design.id, name, headline, brand: color.brand }, [design.sampleName]);
    const message: EditorMessage = { type: "studio:content", content: next, pageKey: "home", flags: [] };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
    const timer = window.setTimeout(() => setShown(true), 250); // let it draw before it replaces the picture
    return () => window.clearTimeout(timer);
  }, [ready, content, color, name, headline, design]);

  return (
    <>
      {near && content && (
        <iframe
          ref={frame}
          src={design.page}
          title={`${design.name} template`}
          tabIndex={-1}
          aria-hidden="true"
          inert
          className="live-site pointer-events-none absolute top-0 left-0 border-0 bg-white"
        />
      )}
      <Image
        src={design.picture}
        alt=""
        fill
        sizes="(min-width: 1024px) 760px, 92vw"
        className={`object-cover object-top transition-opacity duration-500 motion-reduce:transition-none ${shown ? "opacity-0" : "opacity-100"}`}
      />
    </>
  );
}
