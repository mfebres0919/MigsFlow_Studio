"use client"; // checks two-step in the browser and links onward

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { editHref } from "@/lib/website-status";
import type { Website } from "@/lib/types";
import { findPublishIssues } from "@/templates/publish-checks";
import { getTemplateDefinition } from "@/templates/registry";

// "Getting started" on the Overview (Phase 3, Milestone 3.5): the steps from
// a new account to a finished website, with a progress bar.
//
// Nothing is ticked by hand. Each step is worked out from the real data,
// with the same rules as the editor's yellow and red "before you publish"
// list (templates/publish-checks.ts): change the business details, and the
// first step ticks itself. It disappears once everything is done.

type Step = {
  title: string;
  text: string;
  done: boolean;
  href: string;
  action: string;
};

export default function GettingStarted({ websites }: { websites: Website[] }) {
  // Two-step isn't part of the website, so it's asked for separately. null = still checking.
  const [twoStep, setTwoStep] = useState<boolean | null>(null);
  useEffect(() => {
    createClient()
      .auth.mfa.listFactors()
      .then(
        ({ data }) => setTwoStep((data?.totp.length ?? 0) > 0),
        () => setTwoStep(false),
      );
  }, []);

  // The practice website first, otherwise the most recently edited one.
  const site = websites.find((item) => item.isPractice) ?? websites[0];
  const template = site ? getTemplateDefinition(site.templateId) : undefined;
  if (!site || !template) return null;

  const issues = findPublishIssues(template, site.draft);
  const edit = editHref(site);
  const steps: Step[] = [
    {
      title: "Fill in your business details",
      text: "Your name, phone, email and the area you serve, in place of the samples.",
      done: !issues.some((issue) => issue.level === "required"),
      href: edit,
      action: "Open the editor",
    },
    {
      title: "Add your own photos",
      text: "Swap the sample photos for your own work, team or logo.",
      done: !issues.some((issue) => issue.fieldType === "image"),
      href: edit,
      action: "Change photos",
    },
    {
      title: "Check the suggested sections",
      text: "Services, hours and the other sections marked “Suggested” in the editor.",
      done: !issues.some(
        (issue) => issue.level === "recommended" && issue.fieldType !== "image",
      ),
      href: edit,
      action: "Review",
    },
    {
      title: "Publish your website",
      text: "When it looks right, press Publish in the editor.",
      done: site.status === "published",
      href: edit,
      action: "Go to Publish",
    },
    {
      title: "Turn on two-step verification",
      text: "A code from an app on your phone keeps your account safe, even if someone gets into your email.",
      done: twoStep === true,
      href: "/dashboard/settings",
      action: "Turn it on",
    },
  ];

  const finished = steps.filter((step) => step.done).length;
  if (finished === steps.length) return null;
  const next = steps.find((step) => !step.done);

  return (
    <section
      aria-labelledby="getting-started-title"
      className="rounded-panel border border-line bg-panel p-5 shadow-[0_18px_50px_-34px_rgb(11_60_255/0.35)] sm:p-6"
    >
      {/* The tour lights up this heading and the bar (data-tour), not the whole
          list, so its card fits underneath. */}
      <div data-tour="checklist">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="getting-started-title" className="font-display text-lg font-extrabold tracking-tight">
              Getting started
            </h2>
            <p className="mt-1 text-sm text-fg-muted">
              {finished} of {steps.length} done
              {site.isPractice
                ? " on your practice website"
                : ` on ${site.name}`}
              .
            </p>
          </div>
          <p className="font-display text-xl font-extrabold text-signal">
            {Math.round((finished / steps.length) * 100)}%
          </p>
        </div>

        {/* The progress bar. role="progressbar" lets screen readers announce how far along it is. */}
        <div
          role="progressbar"
          aria-label="Getting started progress"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={finished}
          className="mt-3 h-2 overflow-hidden rounded-full bg-raised"
        >
          <div
            // The width is a live number, so it's set as a style (the handbook's dynamic-value exception).
            style={{ width: `${(finished / steps.length) * 100}%` }}
            className="h-full rounded-full bg-brand-gradient transition-[width] duration-700 ease-out motion-reduce:transition-none"
          />
        </div>
      </div>

      <ol className="mt-5 grid gap-2">
        {steps.map((step) => {
          const isNext = step === next;
          return (
            <li
              key={step.title}
              className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border px-4 py-3 ${
                isNext ? "border-accent/40 bg-accent/5 dark:bg-accent/10" : "border-line"
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid size-7 shrink-0 place-items-center rounded-full border ${
                  step.done
                    ? "border-success bg-success text-white"
                    : "border-line-strong"
                }`}
              >
                {step.done && <Check className="size-4" />}
              </span>
              <div className="min-w-48 flex-1">
                <p
                  className={`font-medium ${step.done ? "text-fg-muted line-through decoration-1" : ""}`}
                >
                  {step.title}
                  <span className="sr-only">
                    {step.done ? " (done)" : " (to do)"}
                  </span>
                </p>
                {!step.done && (
                  <p className="text-sm text-fg-muted">{step.text}</p>
                )}
              </div>
              {!step.done && (
                <Link
                  href={step.href}
                  className={`group inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors ${
                    isNext
                      ? "bg-accent text-white shadow-[0_10px_28px_-12px_rgb(11_60_255/0.7)] hover:bg-accent-hover"
                      : "text-signal hover:bg-raised"
                  }`}
                >
                  {step.action}
                  <span className="sr-only">: {step.title}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
