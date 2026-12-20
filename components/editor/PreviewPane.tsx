"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, PencilLine } from "lucide-react";
import DeviceToggle, { type Device } from "@/components/editor/DeviceToggle";
import { useDeviceFrame } from "@/hooks/useDeviceFrame";
import { isStudioMessage, type EditorMessage, type PreviewFlag } from "@/lib/preview-messages";
import type { SiteContent } from "@/templates/types";

// The right-hand side of the editor: the live preview.
//
// The website is shown in an <iframe>, a separate page inside this one. That
// is what makes the tablet and phone buttons honest: the template's layout
// follows the width of the page it is in, and only an iframe gives it a page
// of its own to be narrow in.
//
// After every edit this component sends the content to that page with
// postMessage (see lib/preview-messages.ts). Nothing is saved by doing so.

type PreviewPaneProps = {
  /** The page to show in the preview frame. */
  src: string;
  content: SiteContent;
  pageKey: string;
  /** Fields still holding placeholders, outlined in the preview. */
  flags: PreviewFlag[];
  /** HTML templates: each page's address, so links between the pages work. */
  pageUrls?: Record<string, string>;
  device: Device;
  onDeviceChange: (device: Device) => void;
  /** "edit": click to change things, outlines on hover. "preview": the website exactly as visitors see it. */
  mode: "edit" | "preview";
  onModeChange: (mode: "edit" | "preview") => void;
  /** Called when a menu link is clicked inside the preview. */
  onPageChange: (pageKey: string) => void;
  /** Called when something editable is clicked in the preview. */
  onSelectField: (path: string, typing: boolean) => void;
  /** Called when the customer types directly on the preview. */
  onInlineEdit: (path: string, value: string) => void;
  /** Called when a picture file is dropped on a photo in the preview. */
  onDropImage: (path: string, file: File) => void;
};

export default function PreviewPane({
  src,
  content,
  pageKey,
  flags,
  pageUrls,
  device,
  onDeviceChange,
  mode,
  onModeChange,
  onPageChange,
  onSelectField,
  onInlineEdit,
  onDropImage,
}: PreviewPaneProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  // Counts the times the preview said it is ready. An HTML template loads a
  // new page when the customer switches pages, and each one needs the content.
  const [ready, setReady] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  // Listen for messages coming back from the preview page.
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      // Only trust messages from our own site AND from our own iframe.
      if (event.origin !== window.location.origin) return;
      if (event.source !== frame.current?.contentWindow) return;
      if (!isStudioMessage(event.data)) return;

      if (event.data.type === "studio:ready") setReady((count) => count + 1);
      if (event.data.type === "studio:page") onPageChange(event.data.pageKey);
      if (event.data.type === "studio:notice") setNotice(event.data.text);
      if (event.data.type === "studio:select") onSelectField(event.data.path, event.data.typing);
      if (event.data.type === "studio:edit") onInlineEdit(event.data.path, event.data.value);
      if (event.data.type === "studio:drop-image") onDropImage(event.data.path, event.data.file);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onPageChange, onSelectField, onInlineEdit, onDropImage]);

  // Send the content to the preview: once it is ready, and again after every edit.
  useEffect(() => {
    if (!ready) return;
    const message: EditorMessage = { type: "studio:content", content, pageKey, flags, pageUrls };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  }, [ready, content, pageKey, flags, pageUrls]);

  // How wide the website is drawn, and how much it is shrunk (hooks/useDeviceFrame.ts).
  const { area, pageWidth, holderStyle, frameStyle } = useDeviceFrame(device);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-4 py-2">
        <div className="flex flex-wrap items-center gap-3">
          {/* Edit or Preview (Miguelle, 2026-12-16): Preview hides every editing outline. */}
          <div role="group" aria-label="Preview mode" className="flex rounded-full bg-raised p-1">
            {(
              [
                ["edit", "Edit", PencilLine],
                ["preview", "Preview", Eye],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => onModeChange(value)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-fg-muted hover:text-fg aria-pressed:bg-accent aria-pressed:text-white"
              >
                <Icon aria-hidden="true" className="size-4" />
                {label}
              </button>
            ))}
          </div>
          <DeviceToggle device={device} onChange={onDeviceChange} />
          {/* How wide the website is being drawn right now. */}
          {pageWidth > 0 && <p className="text-sm text-fg-muted">{Math.round(pageWidth)} px wide</p>}
        </div>
        {/* Messages from the preview, read out by screen readers when they appear. */}
        <p aria-live="polite" className="text-sm text-fg-muted">
          {notice ??
            (mode === "edit"
              ? "Click any text to change it, or drop a photo onto a picture."
              : "This is how visitors will see your website once it's published.")}
        </p>
      </div>

      <div ref={area} className="min-h-0 flex-1 overflow-hidden bg-raised">
        <div style={holderStyle} className="mx-auto overflow-hidden bg-white shadow-lg">
          <iframe
            ref={frame}
            src={src}
            title="Live preview of your website"
            style={frameStyle}
            className="origin-top-left border-0"
          />
        </div>
      </div>
    </div>
  );
}
