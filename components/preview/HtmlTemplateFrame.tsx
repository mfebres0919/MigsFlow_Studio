"use client";

import { useEffect, useRef, useState } from "react";
import { isStudioMessage, type EditorMessage } from "@/lib/preview-messages";
import type { SiteContent } from "@/templates/types";

// Shows a hand-written HTML template (one in public/site-templates/) with a
// website's content filled in.
//
// The template is a complete web page of its own, with its own CSS and
// JavaScript, so it is shown in an <iframe> where none of Studio's styles
// can touch it. The page includes public/studio-bridge.js; when that says it
// is ready, this component sends it the content, and it puts the customer's
// words and pictures in place.
//
// A template can have more than one page (one HTML file each). A link to
// another page makes the bridge ask for it (studio:page); this frame then
// loads that page, which says it is ready, and gets the content in turn.

type HtmlTemplateFrameProps = {
  /** Each page's address by page key, e.g. { home: "/site-templates/your-template/index.html" } (templates/html-pages.ts). */
  pageUrls: Record<string, string>;
  content: SiteContent;
  /** Something the page wants the customer told, e.g. "the form did not send". */
  onNotice?: (text: string) => void;
};

export default function HtmlTemplateFrame({ pageUrls, content, onNotice }: HtmlTemplateFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [pageKey, setPageKey] = useState("home");
  // Counts the "ready" messages: every page that loads needs the content.
  const [ready, setReady] = useState(0);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      // Only trust messages from our own site AND from our own iframe.
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (!isStudioMessage(event.data)) return;
      if (event.data.type === "studio:ready") setReady((count) => count + 1);
      if (event.data.type === "studio:notice") onNotice?.(event.data.text);
      if (event.data.type === "studio:page") {
        const next = event.data.pageKey;
        if (pageUrls[next]) setPageKey(next);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onNotice, pageUrls]);

  useEffect(() => {
    if (!ready) return;
    // flags: none here. Outlines are for the editor only, not this full preview.
    const message: EditorMessage = { type: "studio:content", content, pageKey, flags: [], pageUrls };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }, [ready, content, pageKey, pageUrls]);

  return <iframe ref={frame} src={pageUrls[pageKey] ?? pageUrls.home} title="Your website" className="min-h-0 w-full flex-1 border-0 bg-white" />;
}
