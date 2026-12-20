"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronsDownUp, CircleCheck, Eye } from "lucide-react";
import WebsiteStatusBadge from "@/components/dashboard/WebsiteStatusBadge";
import type { Device } from "@/components/editor/DeviceToggle";
import type { FieldContext } from "@/components/editor/FieldRenderer";
import PanelResizer from "@/components/editor/PanelResizer";
import PreviewPane from "@/components/editor/PreviewPane";
import PublishDialog from "@/components/editor/PublishDialog";
import ScopePicker from "@/components/editor/ScopePicker";
import SectionForm from "@/components/editor/SectionForm";
import SetupProgress from "@/components/editor/SetupProgress";
import UnsavedDialog from "@/components/editor/UnsavedDialog";
import Button from "@/components/ui/Button";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { templates as catalog } from "@/lib/mock/templates";
import Toast, { type ToastMessage } from "@/components/ui/Toast";
import { useMediaUrls } from "@/hooks/useMediaUrls";
import { listMedia, uploadImage } from "@/lib/data/media";
import { publishWebsite, saveDraft } from "@/lib/data/websites";
import { getSectionContent, setFieldValue, setTextAtTarget, setValueAtTarget } from "@/lib/editor/content-path";
import { editFieldType, editKind, parseEditPath, type EditTarget } from "@/lib/editor/edit-path";
import { mediaIdsIn, mediaSrc } from "@/lib/media/ref";
import { previewHref } from "@/lib/website-status";
import type { MediaItem, Website } from "@/lib/types";
import { countRequiredFields, findPublishIssues, SITE_SCOPE, type PublishIssue } from "@/templates/publish-checks";
import { htmlPageUrls } from "@/templates/html-pages";
import { isHidden, withSectionHidden } from "@/templates/visibility";
import type { FieldValue, TemplateDefinition } from "@/templates/types";

// The Website Editor: fields on the left, live preview on the right.
//
// This component is the editor's memory. It holds the content being edited
// and hands pieces of it down to the form and the preview. When a field
// changes, the new content is stored here, and both sides redraw from it.
// That one-way loop (state down, changes up) is the core idea of React.

type EditorShellProps = {
  website: Website;
  template: TemplateDefinition;
};


// The editing panel's width in pixels: where it starts, and how far it can be dragged.
const PANEL = { start: 448, min: 320, max: 720 };
const PANEL_KEY = "migsflow-studio:editor-panel-width";

export default function EditorShell({ website: loaded, template }: EditorShellProps) {
  const pages = template.schema.pages;
  const templateName = catalog.find((item) => item.id === template.id)?.name;
  // useMemo: the same object between redraws, so the preview does not resend for nothing.
  const pageUrls = useMemo(() => htmlPageUrls(template), [template]);

  // The website's facts (status, dates). Replaced after each save or publish.
  const [website, setWebsite] = useState(loaded);
  // The content as it is on screen right now, including edits not yet saved.
  const [content, setContent] = useState(loaded.draft);
  // The content as it was last saved. Edits always create a NEW content
  // object (see setFieldValue), so "is it still the saved object?" answers
  // "are there unsaved changes?".
  const [savedContent, setSavedContent] = useState(loaded.draft);
  const unsaved = content !== savedContent;

  // Which group of fields is shown: site-wide settings or one page.
  const [scope, setScope] = useState(pages[0].key);
  // Which page the preview shows. Follows "scope", except on site-wide settings.
  const [previewPage, setPreviewPage] = useState(pages[0].key);
  // The sections that are open, as "page:section". Several can be open at
  // once, each closes on its own, and every tab remembers its own (Miguelle, 2026-12-16).
  const [openSections, setOpenSections] = useState<ReadonlySet<string>>(new Set());
  const openSection = useCallback((page: string, key: string) => setOpenSections((current) => new Set(current).add(`${page}:${key}`)), []);
  const closeSection = (page: string, key: string) =>
    setOpenSections((current) => {
      const next = new Set(current);
      next.delete(`${page}:${key}`);
      return next;
    });
  const openHere = [...openSections].filter((entry) => entry.startsWith(`${scope}:`));
  const [device, setDevice] = useState<Device>("fit");
  // The live preview's mode: "edit" (click to change, outlines on hover) or
  // "preview" (exactly as visitors see it, no outlines). Miguelle, 2026-12-16.
  const [previewMode, setPreviewMode] = useState<"edit" | "preview">("edit");

  // How wide the editing panel is. Dragging the divider changes it, and the
  // choice is remembered in this browser for next time.
  // The function inside useState runs once, when the editor first appears,
  // to work out the starting value. (The editor only ever appears in the
  // browser, after the website has loaded, so reading browser storage is safe.)
  const [panelWidth, setPanelWidth] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(PANEL_KEY));
      if (saved >= PANEL.min && saved <= PANEL.max) return saved;
    } catch {
      // Storage blocked: fall through to the normal width.
    }
    return PANEL.start;
  });
  function resizePanel(width: number) {
    setPanelWidth(width);
    try {
      localStorage.setItem(PANEL_KEY, String(width));
    } catch {
      // Not remembered this time; nothing else is affected.
    }
  }
  // Phones show one side at a time.
  const [phoneView, setPhoneView] = useState<"edit" | "preview">("edit");

  const [busy, setBusy] = useState<"saving" | "publishing" | null>(null);
  // The pop-up message at the top after saving or publishing (components/ui/Toast.tsx).
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const say = useCallback((tone: ToastMessage["tone"], text: string) => setToast({ tone, text, id: Date.now() }), []);
  const closeToast = useCallback(() => setToast(null), []);
  const [publishOpen, setPublishOpen] = useState(false);
  // The content a save last failed for. Autosave doesn't keep retrying the
  // same content; the next edit (or "Try again") does.
  const [failedFor, setFailedFor] = useState<typeof content | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);

  // Editing by clicking on the preview. "wanted" is the field that was just
  // clicked there; the effect below brings its input into view in the form.
  const form = useRef<HTMLElement>(null);
  const [wanted, setWanted] = useState<(EditTarget & { typing: boolean; at: number }) | null>(null);
  // useRouter lets code move to another page, the way clicking a <Link> does.
  const router = useRouter();
  const websitesPage = "/dashboard/websites";

  // Ask the browser to warn before the tab is closed with unsaved changes.
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  // The customer's uploaded pictures. Loaded once when the editor opens, then
  // added to as they upload more.
  const [uploads, setUploads] = useState<MediaItem[]>([]);
  useEffect(() => {
    listMedia().then(setUploads, () => undefined); // if the list cannot be read, the editor still works without it
  }, []);

  const addImage = useCallback(async (file: File) => {
    const item = await uploadImage(file);
    setUploads((current) => [item, ...current]);
    return item;
  }, []);

  // Addresses for showing uploaded pictures in the form (thumbnails and the current picture).
  const resolveSrc = useMediaUrls([...new Set([...uploads.map((item) => item.id), ...mediaIdsIn(content)])]);

  // A browser's normal reaction to a file dropped on a page is to OPEN it,
  // which would replace the editor and lose unsaved work. Stop that everywhere
  // except the photo drop areas (marked data-dropzone), which handle the file themselves.
  useEffect(() => {
    const guard = (event: DragEvent) => {
      if (event.target instanceof Element && event.target.closest("[data-dropzone]")) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "none";
    };
    window.addEventListener("dragover", guard);
    window.addEventListener("drop", guard);
    return () => {
      window.removeEventListener("dragover", guard);
      window.removeEventListener("drop", guard);
    };
  }, []);

  // useMemo re-runs the checks only when the content changes, not on every redraw.
  const issues = useMemo(() => findPublishIssues(template, content), [template, content]);
  // The same list, as the preview needs it: which field addresses to outline, and in which color.
  const flags = useMemo(() => issues.map((issue) => ({ path: issue.path, level: issue.level })), [issues]);
  const context: FieldContext = useMemo(
    () => ({ pages, images: template.stockImages, uploads, uploadImage: addImage, resolveSrc }),
    [pages, template, uploads, addImage, resolveSrc],
  );

  const sections = scope === SITE_SCOPE ? template.schema.site : (pages.find((page) => page.key === scope)?.sections ?? []);

  // The search engine listing isn't a part of the page, so it sits above the numbered sections.
  const listing = scope === SITE_SCOPE ? [] : sections.filter((section) => section.key === "seo");
  const parts = sections.filter((section) => !listing.includes(section));

  // The look of the lists (redesign, 2026-12-16): small spaced capitals over each
  // list, and one rounded box per list with a line between its rows.
  const groupLabel = "flex items-center font-display text-[0.6875rem] font-bold tracking-[0.18em] text-fg-muted uppercase";
  const list = "grid grid-cols-1 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel";

  // The search listing, closed: a small Google result, so it's clear what it is.
  function googleSummary(sectionKey: string) {
    const seo = getSectionContent(content, scope, sectionKey);
    const title = typeof seo.title === "string" && seo.title ? seo.title : "Page title";
    const description = typeof seo.description === "string" ? seo.description : "";
    return (
      <span className="block rounded-xl border border-line bg-ink px-3 py-2.5">
        <span className="block truncate text-xs text-fg-muted">{website.customDomain ?? website.address}</span>
        <span className="block truncate font-medium text-signal">{title}</span>
        {description && <span className="line-clamp-2 text-xs text-fg-muted">{description}</span>}
      </span>
    );
  }

  function sectionForm(section: (typeof sections)[number], number?: number, summary?: React.ReactNode) {
    // Does this section still hold placeholder content? The worst case decides the note.
    const found = issues.filter((issue) => issue.scope === scope && issue.sectionKey === section.key);
    const flag = found.some((issue) => issue.level === "required") ? "required" : found.length > 0 ? "recommended" : undefined;
    return (
      <SectionForm
        // The key includes the scope, so switching pages starts each section fresh.
        key={`${scope}:${section.key}`}
        section={section}
        number={number}
        summary={summary}
        content={getSectionContent(content, scope, section.key)}
        open={openSections.has(`${scope}:${section.key}`)}
        onToggle={(open) => (open ? openSection(scope, section.key) : closeSection(scope, section.key))}
        onFieldChange={(fieldKey, value) => changeField(section.key, fieldKey, value)}
        context={context}
        flag={flag}
        fieldIssues={found}
        visibility={
          section.hideable && scope !== SITE_SCOPE
            ? { hidden: isHidden(content, scope, section.key), onChange: (hidden) => changeVisibility(section.key, hidden) }
            : undefined
        }
      />
    );
  }

  function chooseScope(next: string) {
    setScope(next);
    if (next !== SITE_SCOPE) setPreviewPage(next);
  }

  // A menu link was clicked inside the preview: follow it in the form too.
  // useCallback keeps this the same function between redraws, so the preview
  // does not re-attach its message listener every time.
  const followPreview = useCallback((pageKey: string) => {
    setPreviewPage(pageKey);
    setScope((current) => (current === SITE_SCOPE ? current : pageKey));
  }, []);

  // Something editable was clicked in the preview: show its field in the form.
  const selectField = useCallback(
    (path: string, typing: boolean) => {
      const target = parseEditPath(path);
      // Ignore anything that is not a real field of this template.
      if (!target || !editKind(template.schema, path)) return;
      setScope(target.scope);
      openSection(target.scope, target.sectionKey);
      setWanted({ ...target, typing, at: Date.now() }); // "at" makes each click count, even on the same field
      // On a phone only one side shows. Typing in place stays on the preview;
      // anything else needs the form, so switch to it.
      if (!typing) setPhoneView("edit");
    },
    [template.schema, openSection],
  );

  // The customer typed directly on the preview: store the new words. The
  // form on the left redraws from the same content, so it stays in step.
  const applyInlineEdit = useCallback(
    (path: string, value: string) => {
      const target = parseEditPath(path);
      if (!target || editKind(template.schema, path) !== "text") return;
      setContent((current) => setTextAtTarget(current, target, value));
    },
    [template.schema],
  );

  // A picture file was dropped on a photo in the preview: store it, then use it there.
  const dropImage = useCallback(
    async (path: string, file: File) => {
      const target = parseEditPath(path);
      if (!target || editFieldType(template.schema, path) !== "image") return;
      try {
        const item = await addImage(file);
        setContent((current) => setValueAtTarget(current, target, { src: mediaSrc(item.id), alt: "" }));
        say("saved", "Photo replaced. Add a short description of it in the form on the left.");
        selectField(path, false); // open its field, where the description goes
      } catch (problem) {
        say("error", problem instanceof Error ? problem.message : "That picture could not be added.");
      }
    },
    [template.schema, addImage, selectField, say],
  );

  // After the form has redrawn with the right section open, scroll the
  // clicked field into view. If it cannot be typed in place (a photo, a
  // color), also move the keyboard focus to its input.
  useEffect(() => {
    if (!wanted) return;
    const body = form.current?.querySelector(`[data-section-key="${CSS.escape(wanted.sectionKey)}"] [data-section-body]`);
    let element = body?.querySelector<HTMLElement>(`:scope > [data-field="${CSS.escape(wanted.fieldKey)}"]`) ?? null;
    if (element && wanted.itemId) {
      const entry = element.querySelector<HTMLElement>(`[data-item="${CSS.escape(wanted.itemId)}"]`);
      const inner = wanted.subKey ? entry?.querySelector<HTMLElement>(`[data-field="${CSS.escape(wanted.subKey)}"]`) : null;
      element = inner ?? entry ?? element;
    }
    if (!element) return;
    const found = element;
    const typing = wanted.typing;

    const show = () => {
      found.scrollIntoView({ block: "center" });
      // preventScroll: the line above already put it in view, and letting the
      // browser scroll again could move the whole editor.
      if (!typing) found.querySelector<HTMLElement>("input, textarea, select, button")?.focus({ preventScroll: true });
    };

    // If the section is still sliding open, wait for it to finish; scrolling
    // to a field inside a half-open section would land in the wrong place.
    const sliding = body instanceof HTMLElement && body.parentElement && body.parentElement.offsetHeight < body.offsetHeight - 1;
    if (!sliding) return show();
    const timer = setTimeout(show, 320);
    return () => clearTimeout(timer);
  }, [wanted]);

  function changeField(sectionKey: string, fieldKey: string, value: FieldValue) {
    setContent((current) => setFieldValue(current, scope, sectionKey, fieldKey, value));
  }

  // Switches a section off or on (only sections the template marks hideable).
  function changeVisibility(sectionKey: string, hidden: boolean) {
    setContent((current) => withSectionHidden(current, scope, sectionKey, hidden));
  }

  // Returns true if the draft was saved, so callers can decide what happens next.
  // Quiet when it works (the top bar says "All changes saved"); a pop-up only if it fails.
  const handleSave = useCallback(async (): Promise<boolean> => {
    setBusy("saving");
    const snapshot = content; // exactly what is being saved
    try {
      setWebsite(await saveDraft(website.id, snapshot));
      setSavedContent(snapshot);
      setFailedFor(null);
      return true;
    } catch (error) {
      setFailedFor(snapshot);
      say("error", error instanceof Error ? error.message : "Your changes could not be saved.");
      return false;
    } finally {
      setBusy(null);
    }
  }, [content, website.id, say]);

  // Autosave (Miguelle, 2026-12-16): a moment after the last change, the draft
  // saves itself, so there's no Save button to forget. Visitors still see only
  // what was last published.
  useEffect(() => {
    if (!unsaved || busy || content === failedFor) return;
    const timer = setTimeout(() => void handleSave(), 1200);
    return () => clearTimeout(timer);
  }, [unsaved, busy, content, failedFor, handleSave]);
  const saveState = busy === "saving" ? "saving" : failedFor && unsaved ? "failed" : unsaved ? "pending" : "saved";

  // "Save changes" in the leaving question: save first, and only leave if that worked.
  async function saveAndLeave() {
    const saved = await handleSave();
    setLeaveOpen(false);
    if (saved) router.push(websitesPage);
  }

  async function handlePublish() {
    setBusy("publishing");
    try {
      const snapshot = content;
      if (unsaved) {
        await saveDraft(website.id, snapshot); // publish what is on screen, not an older save
        setSavedContent(snapshot);
      }
      setWebsite(await publishWebsite(website.id));
      setPublishOpen(false);
      say("published", "Published! (Simulated: nothing goes online in this prototype yet.)");
    } catch (error) {
      say("error", error instanceof Error ? error.message : "The website could not be published.");
    } finally {
      setBusy(null);
    }
  }

  // From the publish checklist: open the right page and section, then scroll
  // to the field itself and put the cursor in it (the "wanted" effect above).
  function goToIssue(issue: PublishIssue) {
    setPublishOpen(false);
    chooseScope(issue.scope);
    openSection(issue.scope, issue.sectionKey);
    setWanted({ scope: issue.scope, sectionKey: issue.sectionKey, fieldKey: issue.fieldKey, typing: false, at: Date.now() });
    setPhoneView("edit");
  }

  const tab = "min-h-11 flex-1 rounded-control font-medium text-fg-muted aria-pressed:bg-raised aria-pressed:text-fg";

  return (
    // The editor fills the screen exactly (h-dvh) and each side scrolls on its
    // own, like an app, instead of the whole page scrolling. overflow-hidden
    // makes sure nothing can ever scroll the editor as a whole.
    <div className="relative flex h-dvh flex-col overflow-hidden">
      {/* The names on <header> and <main> tell the editor's own regions apart from
          the website's header and main content, which sit in the preview below. */}
      <header aria-label="Website editor" className="bg-panel">
        {/* Redesign (Miguelle, 2026-12-16): a round back button, then which website
            this is (and its template), and on the right whether everything is saved. */}
        <div className="flex items-center justify-between gap-2 px-3 py-3.5 sm:gap-3 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href={websitesPage}
              // With unsaved edits, stop the link and ask first. Otherwise it is an ordinary link.
              onClick={(event) => {
                if (!unsaved) return;
                event.preventDefault();
                setLeaveOpen(true);
              }}
              className="group flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line p-1 text-sm sm:pr-4 font-semibold text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              <span className="grid size-9 place-items-center rounded-full bg-raised transition-colors group-hover:bg-accent group-hover:text-white">
                <ChevronLeft aria-hidden="true" className="size-5" />
              </span>
              <span className="hidden sm:inline">My websites</span>
              <span className="sr-only sm:hidden">My websites</span>
            </Link>
            <span aria-hidden="true" className="hidden h-8 w-px bg-line sm:block" />
            <div className="min-w-0">
              <p className="hidden truncate font-display text-[0.625rem] font-bold tracking-[0.18em] text-fg-muted uppercase sm:block">
                Editing{templateName ? ` · ${templateName} template` : ""}
              </p>
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="truncate font-display text-base font-bold tracking-wide sm:text-lg">
                  <span className="sr-only">Editing </span>
                  {website.name}
                </h1>
                {/* On a phone the name needs the room. */}
                <span className="hidden shrink-0 sm:inline-flex">
                  <WebsiteStatusBadge website={website} />
                </span>
              </div>
            </div>
          </div>

          {/* Saving and publishing live here (Miguelle, 2026-12-16), with autosave
              there's no Save button: just whether everything is saved. */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <p aria-live="polite" className="hidden items-center gap-2 text-sm font-medium text-fg-muted md:flex">
              {saveState === "saved" ? (
                <CircleCheck aria-hidden="true" className="size-4 text-success" />
              ) : (
                <span aria-hidden="true" className={`size-2 rounded-full ${saveState === "failed" ? "bg-danger" : "bg-warning"}`} />
              )}
              {saveState === "saving" ? "Saving…" : saveState === "failed" ? "Not saved" : saveState === "pending" ? "Unsaved changes" : "All changes saved"}
            </p>
            {saveState === "failed" && (
              <Button size="sm" variant="secondary" onClick={() => void handleSave()}>
                Try again
              </Button>
            )}
            {/* The whole website in its own tab, the way visitors will see it. */}
            <a
              href={previewHref(website)}
              target="_blank"
              rel="noopener"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-3.5 text-sm font-semibold text-fg hover:border-accent hover:bg-raised sm:px-4"
            >
              <Eye aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Preview</span>
              <span className="sr-only">(opens in a new tab)</span>
              <span className="sr-only sm:hidden">Preview</span>
            </a>
            <button
              type="button"
              onClick={() => setPublishOpen(true)}
              disabled={busy !== null}
              className="inline-flex h-10 items-center rounded-full bg-accent px-4 text-sm font-semibold text-white shadow-[0_10px_28px_-12px_rgb(11_60_255/0.7)] hover:bg-accent-hover disabled:opacity-50 sm:px-5"
            >
              Publish
            </button>
            <span aria-hidden="true" className="hidden h-8 w-px bg-line sm:block" />
            {/* Light / dark mode, top right: just the sun or moon (Miguelle, 2026-11-29). */}
            <ThemeToggle variant="icon" />
          </div>
        </div>
        {/* A thin brand line under the bar. */}
        <div aria-hidden="true" className="h-0.5 bg-linear-to-r from-signal via-accent to-pop opacity-80" />

        <div className="flex gap-1 border-t border-line p-1 lg:hidden">
          <button type="button" aria-pressed={phoneView === "edit"} onClick={() => setPhoneView("edit")} className={tab}>
            Edit fields
          </button>
          <button type="button" aria-pressed={phoneView === "preview"} onClick={() => setPhoneView("preview")} className={tab}>
            See website
          </button>
        </div>
      </header>

      {/* <main> holds everything below the top bar, so every part of the editor
          sits inside a named region that screen-reader users can jump between.
          min-h-0 lets the two sides shrink to the space left and scroll inside it. */}
      <main id="main" aria-label="Website editor" className="flex min-h-0 flex-1 flex-col">
        <div className="flex min-h-0 flex-1">
          {/* The editing panel: a scrolling form with a title that stays at the
              top and the Save / Publish bar that stays at the bottom. */}
          <div
            // The panel's width is a number that changes as the divider is
            // dragged, so it is passed in as a CSS variable (the handbook's
            // dynamic-value exception). It only applies on wide screens; on a
            // phone the panel is simply full width.
            style={{ "--panel-width": `${panelWidth}px` } as React.CSSProperties}
            className={`w-full shrink-0 flex-col lg:flex lg:w-(--panel-width) ${phoneView === "edit" ? "flex" : "hidden"}`}
          >
            <section
              aria-label="Editing panel"
              ref={form}
              data-scope={scope}
              // "relative" matters: the form contains visually hidden helpers
              // (screen-reader text, the file inputs) that are positioned
              // absolutely. Without it they are placed against the whole page,
              // escape this panel's scrolling, and make the page itself scrollable,
              // which showed up as an empty grey band under the editor.
              className="relative min-h-0 flex-1 overflow-y-auto bg-ink"
            >
              {/* "sticky" keeps the page tabs in view while the form scrolls under them. */}
              <div className="sticky top-0 z-10 border-b border-line bg-panel/95 px-4 py-3 backdrop-blur">
                <h2 className="sr-only">Edit your website</h2>
                <ScopePicker pages={pages} scope={scope} lastPage={previewPage} issues={issues} onChange={chooseScope} />
              </div>

              {/* Redesign (Miguelle, 2026-12-16): the search listing first, then the
                  page's sections numbered top to bottom, the way they appear on the website,
                  as one list with lines between the rows (like a design tool's layers). */}
              <div className="grid grid-cols-1 gap-7 px-4 pt-5 pb-8">
                {/* Website setup (Miguelle, 2026-12-16): one place that says what's left before publishing. */}
                <SetupProgress issues={issues} total={countRequiredFields(template, content)} onGoTo={goToIssue} />

                {listing.length > 0 && (
                  <div className="grid grid-cols-1 gap-2.5">
                    <h3 className={groupLabel}>In search results</h3>
                    <div className={list}>{listing.map((section) => sectionForm(section, undefined, googleSummary(section.key)))}</div>
                  </div>
                )}

                {parts.length > 0 && (
                  <div className="grid grid-cols-1 gap-2.5">
                    <div className="flex min-h-8 items-center justify-between gap-2">
                      <h3 className={groupLabel}>
                        {scope === SITE_SCOPE ? "Applies to every page" : "Page sections"}
                        <span className="ml-2 rounded-full bg-raised px-2 py-0.5 tracking-normal text-fg">{parts.length}</span>
                      </h3>
                      {openHere.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setOpenSections((current) => new Set([...current].filter((entry) => !openHere.includes(entry))))}
                          className="flex min-h-8 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-fg-muted hover:bg-raised hover:text-fg"
                        >
                          <ChevronsDownUp aria-hidden="true" className="size-4" />
                          Close all
                        </button>
                      )}
                    </div>
                    {/* grid-cols-1 (not plain grid): lets a row shrink, so its one-line summary is cut short instead of widening the panel. */}
                    <div className={list}>{parts.map((section, index) => sectionForm(section, scope === SITE_SCOPE ? undefined : index + 1))}</div>
                  </div>
                )}
              </div>
            </section>
          </div>

          <PanelResizer width={panelWidth} min={PANEL.min} max={PANEL.max} onChange={resizePanel} />

          <section aria-label="Live preview" className={`min-w-0 flex-1 flex-col lg:flex ${phoneView === "preview" ? "flex" : "hidden"}`}>
            <PreviewPane
              // A hand-written HTML template is shown directly, in editing mode.
              // A React template is shown through Studio's own preview page.
              // Each page of an HTML template is its own file.
              // Preview mode loads the same page without editing switched on.
              src={
                template.kind === "html"
                  ? `${htmlPageUrls(template)[previewPage] ?? template.entry}${previewMode === "edit" ? "?studio=edit" : ""}`
                  : `/preview/${website.id}?embed=1${previewMode === "edit" ? "" : "&view=1"}`
              }
              mode={previewMode}
              onModeChange={setPreviewMode}
              pageUrls={pageUrls}
              content={content}
              pageKey={previewPage}
              flags={flags}
              device={device}
              onDeviceChange={setDevice}
              onPageChange={followPreview}
              onSelectField={selectField}
              onInlineEdit={applyInlineEdit}
              onDropImage={dropImage}
            />
          </section>
        </div>

      </main>

      <UnsavedDialog
        open={leaveOpen}
        saving={busy === "saving"}
        onSave={() => void saveAndLeave()}
        onLeave={() => router.push(websitesPage)}
        onStay={() => setLeaveOpen(false)}
      />

      <Toast message={toast} onClose={closeToast} />

      <PublishDialog
        open={publishOpen}
        websiteName={website.name}
        issues={issues}
        publishing={busy === "publishing"}
        onClose={() => setPublishOpen(false)}
        onConfirm={handlePublish}
        onGoTo={goToIssue}
      />
    </div>
  );
}
