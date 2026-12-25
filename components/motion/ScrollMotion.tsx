"use client"; // it watches scrolling and animates elements in the browser

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Scroll animations for the new public look (Miguelle, 2026-12-24), on GSAP,
// the same engine and the same feel as the Bright Haven template's
// javascript/motion.js: blur + rise, ease "power3.out", pieces that reach the
// screen together start one after another.
//
// This file is the ONLY client code the animations need. Sections stay
// Server Components and just mark what should move:
//
//   data-reveal="rise"    comes up from below            (the default)
//   data-reveal="fade"    fades in where it stands
//   data-reveal="left"    slides in from the left
//   data-reveal="right"   slides in from the right
//   data-reveal="card"    rises and grows slightly: cards, pictures, frames
//   data-reveal="words"   a heading that appears word by word
//   data-reveal-delay="0.2"   extra wait, in seconds
//   data-reveal-follow    don't wait to be scrolled to: appear right after
//                         the nearest marked piece before it that has no
//                         "follow" itself (the homepage hero's tabs and
//                         picture follow its buttons, so they are never left
//                         blank at the bottom of a short screen)
//   data-wipe             inside a "words" heading: a piece that is uncovered
//                         from left to right in its turn, instead of word by
//                         word (the gradient phrase in the homepage headline,
//                         and the line under it). data-wipe-duration="1" and
//                         data-wipe-delay="0.8" set its length and extra wait.
//
//   data-letters          inside a "words" heading: a phrase whose words, in a
//                         data-letters-text element, come up letter by letter
//
//   data-float="1"        leans a little toward the mouse; the number sets how
//                         much (negative = away from it)
//
//                         (data-letters-delay="2" waits longer first)
//   data-keep             something inside a "words" heading that isn't words
//                         (the loading bar in the closing headline): left alone
//
//   data-scrub="flatten"  tilted back at first, lies flat as it scrolls up
//                         the screen (its parent needs a "perspective" class)
//   data-scrub="drift"    moves a little slower or faster than the page;
//                         data-speed="0.5" sets how much (negative = the other way)
//   data-scrub="grow"     a little smaller at first, reaches full size as it
//                         scrolls up the screen (the homepage hero's picture)
//   data-scrub="pan"      on touch screens, a tall picture glides upward inside
//                         its window as the page scrolls (with a mouse, hovering
//                         does it instead: ".pan-picture" in app/globals.css)
//   data-scrub="untuck"   slides out from behind its neighbour as the page
//                         scrolls; data-from="left" or "right" is its side
//
//   data-replay           a button that plays the reveals inside its nearest
//                         data-replay-zone again (used on the foundation page)
//
// Each piece plays once and then gets its own styles back, so hover effects
// work normally afterwards. The hidden starting state is in app/globals.css.
// Nothing runs for a visitor who asked for reduced motion: there the CSS
// never hides anything either.

type Effect = "rise" | "fade" | "left" | "right" | "card" | "words";

const HIDDEN = "blur(10px) opacity(0)";
const SHOWN = "blur(0px) opacity(1)";
const GAP = 0.12; // seconds between pieces that arrive together
const WORD_GAP = 0.06; // seconds between the words of a heading
const LETTER_GAP = 0.1; // seconds between the letters of a data-letters phrase

// A wipe is done with clip-path: a window over the element that starts
// closed at the left edge and opens to the right. The small negative
// numbers leave room around it so nothing is trimmed once it is open.
const WIPE_CLOSED = "inset(-25% 104% -25% -4%)";
const WIPE_OPEN = "inset(-25% -4% -25% -4%)";

// Where each effect starts from, besides being blurred and see-through.
const START: Record<Effect, gsap.TweenVars> = {
  rise: { y: 28 },
  fade: {},
  left: { x: -36 },
  right: { x: 36 },
  card: { y: 44, scale: 0.96 },
  words: { y: "0.5em" },
};

function effectOf(element: HTMLElement): Effect {
  const name = element.dataset.reveal;
  return name && name in START ? (name as Effect) : "rise";
}

export default function ScrollMotion() {
  // The address of the page. When it changes, the new page's pieces are found.
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);

    // What actually moves for each marked element: the element itself, or
    // its separate words.
    const pieces = new Map<HTMLElement, Element[]>();
    const finished = new Set<HTMLElement>(); // pieces that have played to the end
    // The highlighted phrases inside word-by-word headings, with how many
    // words come before each one (so it starts in its turn).
    const wipes = new Map<HTMLElement, { phrase: HTMLElement; wordsBefore: number }[]>();

    // The letter-by-letter phrases, the same way.
    const letters = new Map<HTMLElement, { text: HTMLElement; wordsBefore: number; split: SplitText }[]>();

    // Cut a gradient phrase into letters and hide them, ready to come up.
    // - The letters wait below a hidden edge: clip-path cuts the phrase off at
    //   its bottom, so nothing at all shows before a letter's turn. (The
    //   negative numbers leave room above and beside it.)
    // - A gradient can't be painted across letters that move separately, so
    //   it is switched off for now, and each letter gets the one color the
    //   gradient has at its place.
    function cutLetters(text: HTMLElement) {
      const split = SplitText.create(text, { type: "chars", aria: "none" });
      // On a dark section the element says which two colors: data-letters-colors="#ffffff,#8fe6ff".
      const [from, to] = (text.dataset.lettersColors ?? "#0077c2,#0b3cff").split(",");
      const colorAt = gsap.utils.interpolate(from, to);
      split.chars.forEach((letter, index) => {
        gsap.set(letter, {
          color: colorAt(index / Math.max(1, split.chars.length - 1)),
          y: "1.4em",
        });
      });
      gsap.set(text, { backgroundImage: "none", clipPath: "inset(-40% -10% 0% -10%)" });
      return split;
    }

    // One piece again, in its real gradient.
    function joinLetters(text: HTMLElement, split: SplitText) {
      split.revert();
      gsap.set(text, { clearProps: "backgroundImage,clipPath" });
    }

    function playLetters(element: HTMLElement, delay: number) {
      // Anything in the heading that isn't words (data-keep) starts together with them.
      element.querySelectorAll("[data-keep]").forEach((piece) => gsap.delayedCall(delay, () => piece.setAttribute("data-seen", "")));
      letters.get(element)?.forEach(({ text, split, wordsBefore }) => {
        gsap.to(split.chars, {
          y: 0,
          duration: 0.75,
          ease: "back.out(1.5)", // a small overshoot, so each letter lands with a little bounce
          stagger: LETTER_GAP,
          delay: delay + wordsBefore * WORD_GAP + 0.35 + Number(text.dataset.lettersDelay ?? 0),
          onComplete: () => joinLetters(text, split),
        });
      });
    }

    function hide(element: HTMLElement) {
      const targets = pieces.get(element) ?? [element];
      gsap.set(targets, { ...START[effectOf(element)], filter: HIDDEN });
      wipes.get(element)?.forEach(({ phrase }) => gsap.set(phrase, { clipPath: WIPE_CLOSED }));
      letters.get(element)?.forEach((phrase) => {
        joinLetters(phrase.text, phrase.split);
        phrase.split = cutLetters(phrase.text);
      });
    }

    function play(element: HTMLElement, delay: number) {
      const targets = pieces.get(element) ?? [element];
      const isWords = effectOf(element) === "words";
      gsap.to(targets, {
        x: 0,
        y: 0,
        scale: 1,
        filter: SHOWN,
        duration: isWords ? 0.8 : 0.9,
        ease: "power3.out",
        delay: delay + Number(element.dataset.revealDelay ?? 0),
        stagger: isWords ? WORD_GAP : 0,
        overwrite: true,
        onComplete: () => {
          // Finished: hand the element back its normal styles.
          finished.add(element);
          element.setAttribute("data-revealed", "");
          gsap.set(targets, { clearProps: "transform,translate,scale,filter" });
        },
      });
    }

    function playWipes(element: HTMLElement, delay: number) {
      wipes.get(element)?.forEach(({ phrase, wordsBefore }) => {
        gsap.to(phrase, {
          clipPath: WIPE_OPEN,
          duration: Number(phrase.dataset.wipeDuration ?? 1.5), // slow on purpose (Miguelle: "reveals itself slowly")
          ease: "power2.inOut",
          delay: delay + wordsBefore * WORD_GAP + 0.2 + Number(phrase.dataset.wipeDelay ?? 0),
          overwrite: true,
          onComplete: () => gsap.set(phrase, { clearProps: "clipPath" }),
        });
      });
    }

    let watcher: MutationObserver | undefined; // notices pieces added after the page loads

    // gsap.context collects everything made inside it, so one revert()
    // undoes it all when the visitor leaves the page.
    const context = gsap.context(() => {
      const elements = gsap.utils.toArray<HTMLElement>("[data-reveal]:not([data-revealed])");

      elements.forEach((element) => {
        element.style.animation = "none"; // this script has it now: switch the CSS safety net off
        if (effectOf(element) === "words") {
          // SplitText wraps each word so the words can move one by one. It
          // also keeps the whole sentence readable for screen readers.
          // "ignore" leaves a data-wipe phrase in one piece, to be uncovered as a whole.
          const phrases = Array.from(element.querySelectorAll<HTMLElement>("[data-wipe]"));
          const spelled = Array.from(element.querySelectorAll<HTMLElement>("[data-letters]"));
          const split = SplitText.create(element, { type: "words", ignore: [...phrases, ...spelled, ...element.querySelectorAll("[data-keep]")] });
          // How many of the words sit before this phrase on the page.
          const wordsBefore = (phrase: HTMLElement) =>
            split.words.filter((word) => phrase.compareDocumentPosition(word) & Node.DOCUMENT_POSITION_PRECEDING).length;
          pieces.set(element, split.words);
          wipes.set(
            element,
            phrases.map((phrase) => ({ phrase, wordsBefore: wordsBefore(phrase) })),
          );
          letters.set(
            element,
            spelled.flatMap((phrase) => {
              const text = phrase.querySelector<HTMLElement>("[data-letters-text]");
              return text ? [{ text, wordsBefore: wordsBefore(phrase), split: cutLetters(text) }] : [];
            }),
          );
          hide(element);
          element.setAttribute("data-revealed", ""); // the words are hidden now, not the heading
        } else {
          hide(element);
        }
      });

      // A piece marked data-reveal-follow is not watched itself. It is kept
      // with the marked piece before it (its "leader") and plays right after
      // it. With no piece before it, it is watched like any other.
      const leaders: HTMLElement[] = [];
      const followers = new Map<HTMLElement, HTMLElement[]>();
      elements.forEach((element) => {
        const leader = leaders[leaders.length - 1];
        if (leader && element.hasAttribute("data-reveal-follow")) {
          followers.set(leader, [...(followers.get(leader) ?? []), element]);
        } else {
          leaders.push(element);
        }
      });

      // Pieces that reach the screen at the same moment arrive as one batch,
      // in page order, and start one after another.
      ScrollTrigger.batch(leaders, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          // Only pieces the visitor can see take turns. Ones they already
          // scrolled past (a fast scroll, or a link further down the page)
          // play at once, so they never hold up what is on screen.
          let turn = 0;
          (batch as HTMLElement[])
            // each piece, then the pieces that follow it
            .flatMap((element) => [element, ...(followers.get(element) ?? [])])
            .forEach((element) => {
              const passed = element.getBoundingClientRect().bottom < 0;
              const delay = passed ? 0 : turn++ * GAP;
              play(element, delay);
              playWipes(element, delay);
              playLetters(element, delay);
            });
        },
      });

      // "clamp(...)": if the page ends before the usual finishing point, the
      // tilt finishes at the bottom of the page instead of stopping half way.
      gsap.utils.toArray<HTMLElement>('[data-scrub="flatten"]').forEach((element) => {
        gsap.fromTo(
          element,
          { rotateX: 18, scale: 0.92, y: 32 },
          {
            rotateX: 0,
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: element.parentElement, start: "top 92%", end: "clamp(top 28%)", scrub: 0.6 },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>('[data-scrub="drift"]').forEach((element) => {
        const distance = 80 * Number(element.dataset.speed ?? 0.5);
        gsap.fromTo(
          element,
          { y: distance },
          {
            y: -distance,
            ease: "none",
            scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });

      // "grow": a little smaller at first, reaches full size as it comes up the
      // screen. It grows from its top edge, so it never pushes into what is above.
      // "clamp(...)" in start: if the piece is already on screen when the page
      // opens (the hero picture), it still begins from its small size.
      // It never gets bigger than its real size, so it can't cause sideways scroll.
      gsap.utils.toArray<HTMLElement>('[data-scrub="grow"]').forEach((element) => {
        gsap.fromTo(
          element,
          { scale: 0.94, y: 12, transformOrigin: "50% 0%" },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: element.parentElement,
              start: "clamp(top 95%)",
              end: "clamp(top 35%)",
              scrub: 0.6,
            },
          },
        );
      });

      if (window.matchMedia("(hover: none)").matches) {
        gsap.utils.toArray<HTMLElement>('[data-scrub="pan"]').forEach((element) => {
          gsap.to(element, {
            // a little under half of the hidden part, so it never rushes
            y: () => -(element.offsetHeight - (element.parentElement?.offsetHeight ?? 0)) * 0.45,
            ease: "none",
            scrollTrigger: { trigger: element.parentElement, start: "top 45%", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true },
          });
        });
      }

      // These join the page a moment after it loads, so their parent section
      // is watched instead and they are looked up again when they appear.
      const untuck = () => {
        gsap.utils.toArray<HTMLElement>('[data-scrub="untuck"]:not([data-untucked])').forEach((element) => {
          element.setAttribute("data-untucked", "");
          gsap.fromTo(
            element,
            { x: element.dataset.from === "left" ? 90 : -90 },
            {
              x: 0,
              ease: "none",
              scrollTrigger: {
                trigger: element.closest("[role='tabpanel']") ?? element.parentElement,
                start: "clamp(top 95%)",
                end: "clamp(top 15%)",
                scrub: 0.8,
              },
            },
          );
        });
      };
      untuck();
      watcher = new MutationObserver(() => context.add(untuck));
      document.querySelectorAll("[role='tabpanel']").forEach((panel) => watcher?.observe(panel, { childList: true, subtree: true }));
    });

    // When the page gets longer or shorter by itself (a picture arrives, a box
    // changes height), GSAP has to measure again where everything is.
    // Otherwise pieces further down could appear too late, or never.
    let settle: number | undefined;
    let height = document.body.offsetHeight;
    const pageHeight = new ResizeObserver(() => {
      if (document.body.offsetHeight === height) return;
      height = document.body.offsetHeight;
      window.clearTimeout(settle);
      settle = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    });
    pageHeight.observe(document.body);

    function replay(event: MouseEvent) {
      const button = (event.target as Element).closest("[data-replay]");
      const zone = button?.closest("[data-replay-zone]");
      if (!zone) return;
      zone.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element, index) => {
        hide(element);
        play(element, 0.15 + index * GAP);
        playWipes(element, 0.15 + index * GAP);
        playLetters(element, 0.15 + index * GAP);
      });
    }
    document.addEventListener("click", replay);

    // The floating icons pop in the first time they come on screen (".float-bob"
    // in app/globals.css waits for "data-seen").
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.setAttribute("data-seen", "");
        seen.unobserve(entry.target);
      });
    });
    // The box around each icon is watched, because the icon itself starts at no size.
    document.querySelectorAll<HTMLElement>("[data-float]").forEach((box) => seen.observe(box));
    // Notes with an arrow that draws itself wait until they are well on screen.
    const drawn = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-seen", "");
          drawn.unobserve(entry.target);
        });
      },
      { threshold: 0.35 },
    );
    document.querySelectorAll("[data-draw]").forEach((note) => drawn.observe(note));

    // data-float: follow the mouse a little. quickTo is GSAP's fast way to keep
    // steering one value. Touch screens have no pointer to follow, so skip them.
    const floats = window.matchMedia("(hover: hover)").matches
      ? gsap.utils.toArray<HTMLElement>("[data-float]").map((element) => ({
          reach: 22 * Number(element.dataset.float ?? 1),
          x: gsap.quickTo(element, "x", { duration: 1.2, ease: "power3.out" }),
          y: gsap.quickTo(element, "y", { duration: 1.2, ease: "power3.out" }),
        }))
      : [];
    function follow(event: PointerEvent) {
      floats.forEach(({ reach, x, y }) => {
        x((event.clientX / window.innerWidth - 0.5) * 2 * reach);
        y((event.clientY / window.innerHeight - 0.5) * 2 * reach);
      });
    }
    if (floats.length) window.addEventListener("pointermove", follow, { passive: true });

    return () => {
      window.removeEventListener("pointermove", follow);
      seen.disconnect();
      drawn.disconnect();
      document.removeEventListener("click", replay);
      watcher?.disconnect();
      pageHeight.disconnect();
      window.clearTimeout(settle);
      context.revert();
      document.querySelectorAll("[data-untucked]").forEach((element) => element.removeAttribute("data-untucked"));
      // A word-by-word heading that never played goes back to "not shown yet",
      // so it is picked up again if this runs a second time.
      pieces.forEach((_, element) => {
        if (!finished.has(element)) element.removeAttribute("data-revealed");
      });
    };
  }, [pathname]);

  return null; // nothing to draw: it only moves what the page already has
}
