"use client"; // it remembers the chosen topic and the open question

import { useState, useRef } from "react";

// The questions of the new homepage's FAQ (Faq.tsx): topics to choose from,
// and the chosen topic's questions, one open at a time.
//
// - Topics are tabs: click, or use the arrow keys, Home and End.
// - The sign beside each question is MigsFlow's two slanted strokes. When the
//   question opens they cross into an X.
// - The open question's bar fills with the brand gradient; its answer stays on white.
// - Answers slide open and shut (a grid row growing from 0fr to 1fr).
// - Nothing changes by itself.

export type FaqTopic = { id: string; label: string; items: { q: string; a: string }[] };

type FaqBrowserProps = {
  topics: FaqTopic[];
  /** The "ask us" box: under the topics on computers, after the questions on phones. */
  more: React.ReactNode;
};

const stroke =
  "absolute top-0 left-1/2 h-4 w-[3px] rounded-[1px] transition-[translate,rotate] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none";
// Blue strokes on a closed question, white ones on an open question's blue bar.
const strokeColor = (isOpen: boolean) => (isOpen ? "bg-white" : "bg-linear-to-b from-[#18c9ff] to-[#0b3cff]");

export default function FaqBrowser({ topics, more }: FaqBrowserProps) {
  const [topic, setTopic] = useState(0);
  // The open question in the chosen topic; null = all closed. The first one starts open, so it's clear they open.
  const [open, setOpen] = useState<number | null>(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function choose(index: number) {
    if (index === topic) return;
    setTopic(index);
    setOpen(0);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const last = topics.length - 1;
    const forward = event.key === "ArrowDown" || event.key === "ArrowRight";
    const back = event.key === "ArrowUp" || event.key === "ArrowLeft";
    let next: number;
    if (forward) next = topic === last ? 0 : topic + 1;
    else if (back) next = topic === 0 ? last : topic - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    choose(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="relative mt-10 grid gap-5 sm:mt-14 lg:grid-cols-[18rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-6">
      <div>
        <div
          role="tablist"
          aria-label="Topics"
          onKeyDown={onKeyDown}
          className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-1.5"
        >
          {topics.map((entry, index) => {
            const chosen = index === topic;
            return (
              <button
                key={entry.id}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`faq-tab-${entry.id}`}
                aria-selected={chosen}
                aria-controls="faq-panel"
                tabIndex={chosen ? 0 : -1}
                onClick={() => choose(index)}
                className={`relative isolate min-h-12 overflow-hidden rounded-control px-3 py-2 text-left leading-tight min-[25rem]:px-4 text-[0.9375rem] font-semibold transition-colors duration-500 after:absolute after:inset-0 after:-z-10 after:origin-bottom after:transition-transform after:duration-500 after:ease-in-out motion-reduce:transition-none motion-reduce:after:transition-none ${
                  chosen
                    ? "bg-fg text-white after:scale-y-0"
                    : "bg-white/55 text-fg after:scale-y-0 after:bg-white hover:text-accent hover:after:scale-y-100"
                }`}
              >
                {entry.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id="faq-panel"
        aria-labelledby={`faq-tab-${topics[topic].id}`}
        className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-[27rem]"
      >
        {/* key: a new topic draws a new list, which rises in. */}
        <ul key={topics[topic].id} role="list" className="grid gap-3 motion-safe:animate-rise">
          {topics[topic].items.map((item, index) => {
            const isOpen = index === open;
            const answer = `faq-${topics[topic].id}-${index}`;
            return (
              <li
                key={item.q}
                className={`overflow-hidden rounded-panel transition-[background-color,box-shadow] duration-500 motion-reduce:transition-none ${
                  isOpen ? "bg-white shadow-[0_18px_40px_-24px_rgb(11_16_32/0.3)]" : "bg-white/70 hover:bg-white"
                }`}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answer}
                    onClick={() => setOpen(isOpen ? null : index)}
                    // Open: MigsFlow's gradient rises behind the question from the
                    // bottom, like the buttons' hover, and its words turn white
                    // (Miguelle). The answer below stays on white. Once it has
                    // risen, the button itself turns a solid blue too: not
                    // visible, but accessibility checkers can't see the
                    // gradient and would report white words on white.
                    className={`relative isolate flex min-h-16 w-full items-center justify-between gap-5 px-5 py-4 text-left font-heading text-[1.0625rem] leading-snug font-semibold -outline-offset-4 after:absolute after:inset-0 after:-z-10 after:origin-bottom after:bg-linear-to-r after:from-[#0077c2] after:to-[#0b3cff] after:transition-transform after:duration-500 after:ease-in-out motion-reduce:transition-none! motion-reduce:after:transition-none sm:px-7 sm:py-5 sm:text-xl ${
                      isOpen
                        ? "bg-[#0058f0] text-white [transition:color_0.5s,background-color_0s_0.5s] after:scale-y-100 focus-visible:outline-white"
                        : "[transition:color_0.5s] after:scale-y-0"
                    }`}
                  >
                    {item.q}
                    <span aria-hidden="true" className="relative block size-4 shrink-0">
                      <span className={`${stroke} ${strokeColor(isOpen)} ${isOpen ? "-translate-x-1/2 rotate-45" : "-translate-x-[5px] rotate-20"}`} />
                      <span className={`${stroke} ${strokeColor(isOpen)} ${isOpen ? "-translate-x-1/2 -rotate-45" : "translate-x-[2px] rotate-20"}`} />
                    </span>
                  </button>
                </h3>
                {/* "inert" keeps a closed answer away from the Tab key and screen readers. */}
                <div
                  id={answer}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.5,0,0.15,1)] motion-reduce:transition-none ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="relative min-h-0 overflow-hidden">
                    <p className="max-w-2xl px-5 py-5 text-fg-muted sm:px-7 sm:py-6 sm:text-[1.0625rem]">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="lg:col-start-1">{more}</div>
    </div>
  );
}
