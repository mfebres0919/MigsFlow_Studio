// Smooth scrolling (Lenis): mouse wheel and trackpad glide slowly. Off with reduced motion;
// phone touch scrolling stays native. Elements with data-lenis-prevent scroll normally.
(function () {
    if (typeof window.Lenis !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new window.Lenis({
        lerp: 0.075,          // lower = slower, smoother glide
        wheelMultiplier: 0.9
    });
    window.lenis = lenis;

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // In-page links glide to their section and stop below the sticky header
    document.addEventListener("click", function (event) {
        const link = event.target.closest('a[href^="#"]');
        if (!link || event.defaultPrevented) return;
        const id = link.getAttribute("href").slice(1);
        const target = id ? document.getElementById(id) : null;
        if (!target) return;

        event.preventDefault();
        const header = document.querySelector(".site-header");
        const offset = id === "top" ? 0 : -((header ? header.offsetHeight : 0) + 16);
        lenis.scrollTo(target, { offset: offset, duration: 1.4 });
        history.pushState(null, "", "#" + id);

        // Move keyboard focus too, so the next Tab continues from the new section
        if (!target.matches("a, button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
    });
})();

// Site navigation: mobile menu toggle
(function () {
    const navToggle = document.querySelector(".nav-toggle");
    const siteNav = document.querySelector(".site-nav");
    const desktopQuery = window.matchMedia("(min-width: 64rem)");

    if (!navToggle || !siteNav) return;

    function setMenuOpen(isOpen) {
        navToggle.setAttribute("aria-expanded", String(isOpen));
        siteNav.classList.toggle("is-open", isOpen);
    }

    navToggle.addEventListener("click", function () {
        setMenuOpen(navToggle.getAttribute("aria-expanded") !== "true");
    });

    // Close the mobile menu when a link is followed
    siteNav.addEventListener("click", function (event) {
        if (event.target.closest("a") && !desktopQuery.matches) setMenuOpen(false);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
            setMenuOpen(false);
            navToggle.focus();
        }
    });

    document.addEventListener("click", function (event) {
        if (!event.target.closest(".site-header")) setMenuOpen(false);
    });

    desktopQuery.addEventListener("change", function () {
        setMenuOpen(false);
    });
})();

// Back-to-top button: fades in after scrolling past 60% of the first screen
(function () {
    const button = document.querySelector(".back-to-top");
    if (!button) return;

    function update() {
        button.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.6);
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
})();

// Phone quick-contact bar: hidden while any [data-hide-mobile-bar] area
// (the hero, the contact form) is on screen, so it never covers a form
(function () {
    const bar = document.querySelector("[data-mobile-bar]");
    const zones = document.querySelectorAll("[data-hide-mobile-bar]");
    if (!bar || !("IntersectionObserver" in window)) return;

    const onScreen = new Set();

    function update() {
        const show = onScreen.size === 0;
        bar.classList.toggle("is-visible", show);
        document.body.classList.toggle("has-mobile-bar", show);
    }

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) onScreen.add(entry.target);
            else onScreen.delete(entry.target);
        });
        update();
    });

    zones.forEach(function (zone) {
        observer.observe(zone);
    });
})();

// Footer year
(function () {
    document.querySelectorAll("[data-year]").forEach(function (year) {
        year.textContent = new Date().getFullYear();
    });
})();

// Nav highlight on one-page layouts: the link for the section crossing the middle of the
// screen gets .is-current (blue + underline). Pages whose links point elsewhere set
// .is-current in their HTML instead.
(function () {
    const links = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
    if (!links.length || !("IntersectionObserver" in window)) return;

    const sections = links.map(function (link) {
        return document.getElementById(link.getAttribute("href").slice(1));
    }).filter(Boolean);

    function setCurrent(id) {
        links.forEach(function (link) {
            const isCurrent = link.getAttribute("href") === "#" + id;
            link.classList.toggle("is-current", isCurrent);
            if (isCurrent) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
        });
    }

    // A thin band across the middle of the screen: whichever section is in it is current
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) setCurrent(entry.target.id);
        });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (section) {
        observer.observe(section);
    });

    // Back at the top (the hero), nothing is highlighted
    window.addEventListener("scroll", function () {
        if (window.scrollY < window.innerHeight * 0.4) setCurrent(null);
    }, { passive: true });

    // Clicking a link highlights it right away while the page glides there
    links.forEach(function (link) {
        link.addEventListener("click", function () {
            setCurrent(link.getAttribute("href").slice(1));
        });
    });
})();

// Light / dark mode switch. Light is the default; the choice is saved for next time
// (javascript/theme-init.js applies it before the page draws).
(function () {
    const buttons = document.querySelectorAll("[data-theme-toggle]");
    if (!buttons.length) return;

    const root = document.documentElement;
    const isDark = function () {
        return root.getAttribute("data-theme") === "dark";
    };

    function sync() {
        buttons.forEach(function (button) {
            button.setAttribute("aria-pressed", String(isDark()));
        });
    }

    function setTheme(dark) {
        root.classList.add("theme-switching");
        window.setTimeout(function () {
            root.classList.remove("theme-switching");
        }, 450);

        if (dark) root.setAttribute("data-theme", "dark");
        else root.removeAttribute("data-theme");
        try {
            localStorage.setItem("bh-theme", dark ? "dark" : "light");
        } catch (error) {
            // Storage blocked: the choice just won't be remembered
        }
        sync();
    }

    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            setTheme(!isDark());
        });
    });
    sync();
})();

// Scroll arrows: previous / next buttons under any row marked [data-scroll-arrows] that
// actually scrolls sideways. Hidden otherwise.
(function () {
    const rows = document.querySelectorAll("[data-scroll-arrows]");
    if (!rows.length) return;

    rows.forEach(function (row) {
        const name = row.dataset.scrollArrows || "items";
        const controls = document.createElement("div");
        controls.className = "scroll-arrows";
        controls.hidden = true;

        function make(direction) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "scroll-arrow";
            button.setAttribute("aria-label", (direction < 0 ? "Scroll back through " : "Scroll forward through ") + name);
            button.innerHTML = direction < 0
                ? '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 6-6 6 6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                : '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
            button.addEventListener("click", function () {
                row.scrollBy({ left: direction * row.clientWidth * 0.85, behavior: "smooth" });
            });
            return button;
        }

        const prev = make(-1);
        const next = make(1);
        controls.append(prev, next);
        row.after(controls);

        function update() {
            const overflowX = getComputedStyle(row).overflowX;
            const scrolls = (overflowX === "auto" || overflowX === "scroll") && row.scrollWidth > row.clientWidth + 4;
            controls.hidden = !scrolls;
            prev.disabled = row.scrollLeft <= 4;
            next.disabled = row.scrollLeft >= row.scrollWidth - row.clientWidth - 4;
        }

        row.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        // After every page script has run
        window.addEventListener("load", update);
        window.setTimeout(update, 0);
    });
})();

// Filter bar: one horizontal row of pills (.filter-pill buttons) with previous / next buttons,
// edge fades and left / right arrow keys. The page's own script decides what selecting a pill does
// (it toggles .is-active and aria-pressed). Static bars use [data-filter-bar="topic"]; bars built
// by a script call window.BHFilterBar(element) after adding their pills.
window.BHFilterBar = function (bar) {
    if (!bar || bar.dataset.filterBarReady) return;
    bar.dataset.filterBarReady = "true";

    const name = bar.dataset.filterBar || "filter";
    const pills = Array.from(bar.querySelectorAll(".filter-pill"));
    const track = document.createElement("div");
    track.className = "filter-bar-track";
    while (bar.firstChild) track.append(bar.firstChild);

    function arrow(direction) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter-bar-arrow";
        button.setAttribute("aria-label", (direction < 0 ? "Previous " : "Next ") + name);
        button.innerHTML = direction < 0
            ? '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 6-6 6 6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        button.addEventListener("click", function () {
            step(direction, false);
        });
        return button;
    }

    const prev = arrow(-1);
    const next = arrow(1);
    bar.append(prev, track, next);

    function activeIndex() {
        return pills.findIndex(function (pill) {
            return pill.classList.contains("is-active");
        });
    }

    function step(direction, moveFocus) {
        const pill = pills[activeIndex() + direction];
        if (!pill) return;
        pill.click();
        if (moveFocus) pill.focus();
    }

    function updateArrows() {
        const index = activeIndex();
        prev.disabled = index <= 0;
        next.disabled = index >= pills.length - 1;
    }

    // Fade whichever edge has more pills hidden past it
    function updateEdges() {
        const max = track.scrollWidth - track.clientWidth;
        bar.classList.toggle("fade-start", track.scrollLeft > 4);
        bar.classList.toggle("fade-end", track.scrollLeft < max - 4);
    }

    pills.forEach(function (pill) {
        pill.addEventListener("click", function () {
            window.requestAnimationFrame(function () {
                updateArrows();
                // Keep the chosen pill in view inside the scrolling row
                track.scrollTo({
                    left: pill.offsetLeft - track.offsetLeft - track.clientWidth / 2 + pill.offsetWidth / 2,
                    behavior: "smooth"
                });
            });
        });
    });

    track.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            step(event.key === "ArrowRight" ? 1 : -1, true);
        }
    });
    track.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    window.addEventListener("load", updateEdges);

    updateArrows();
    window.requestAnimationFrame(updateEdges);
};

document.querySelectorAll("[data-filter-bar]").forEach(function (bar) {
    window.BHFilterBar(bar);
});

// ==========================================================================
// Scroll animations: elements fade in slowly as they scroll into view, from
// different directions, and big headings come in letter by letter.
// - Fades use filter: opacity() and translate / scale / clip-path, never opacity: 0.
// - The hero h1 is never animated; the hero intro animates on load in CSS.
// - Off with reduced motion (theme-init.js never adds "reveal-on").
// - Once an element has finished, its reveal attributes are removed so its own
//   hover transitions work normally again.
// ==========================================================================
(function () {
    const root = document.documentElement;
    if (!root.classList.contains("reveal-on")) return;

    // [selector, direction]. Directions: up, down, left, right, zoom, wipe.
    const groups = [
        [".section-header > :not(h2)", "up"],
        [".services-header > div > :not(h2)", "up"],
        [".services-header-actions", "right"],
        [".services-tablist", "left"],
        [".services-panels", "right"],
        [".gallery-intro > :not(h2)", "left"],
        [".gallery-showcase", "right"],
        [".about-photo", "wipe"],
        [".about-notice", "down"],
        [".about-visit", "up"],
        [".about-content > :not(h2)", "right"],
        [".contact-info > .eyebrow", "left"],
        [".contact-info > .section-intro", "left"],
        [".contact-methods > li", "up"],
        [".contact-map", "zoom"],
        [".contact-card", "right"],
        [".footer-inner > *", "up"],
        [".footer-bottom", "up"]
    ];
    const headings = ".section-title, .services-title, .about-title";
    const letterDirections = ["up", "down", "left", "right"];
    const revealTime = 1600; // ms, the longest reveal transition in the CSS
    const items = [];

    groups.forEach(function (group) {
        document.querySelectorAll(group[0]).forEach(function (el) {
            if (el.dataset.reveal || el.closest(".hero")) return;
            el.dataset.reveal = group[1];
            items.push(el);
        });
    });

    // Cards in the same row follow each other in a wave
    items.forEach(function (el) {
        const siblings = Array.from(el.parentElement.children).filter(function (child) {
            return child.dataset.reveal;
        });
        const index = Math.min(siblings.indexOf(el), 6);
        el.style.setProperty("--reveal-delay", index * 150 + "ms");
    });

    // Split a heading into letters. Highlighted phrases (gradient text) move as one piece so
    // their gradient isn't broken. Screen readers get the plain words from a hidden copy.
    function split(heading, direction) {
        const label = heading.textContent.replace(/\s+/g, " ").trim();
        const wrap = document.createElement("span");
        wrap.className = "split";
        wrap.setAttribute("aria-hidden", "true");
        while (heading.firstChild) wrap.append(heading.firstChild);
        const plain = document.createElement("span");
        plain.className = "visually-hidden";
        plain.textContent = label;
        heading.append(wrap, plain);

        let index = 0;
        (function walk(node) {
            Array.from(node.childNodes).forEach(function (child) {
                if (child.nodeType === Node.TEXT_NODE) {
                    const fragment = document.createDocumentFragment();
                    child.textContent.split(/(\s+)/).forEach(function (part) {
                        if (!part) return;
                        if (/^\s+$/.test(part)) {
                            fragment.append(document.createTextNode(" "));
                            return;
                        }
                        const word = document.createElement("span");
                        word.className = "split-word";
                        Array.from(part).forEach(function (letter) {
                            const char = document.createElement("span");
                            char.className = "split-char";
                            char.textContent = letter;
                            char.style.setProperty("--i", index);
                            index += 1;
                            word.append(char);
                        });
                        fragment.append(word);
                    });
                    child.replaceWith(fragment);
                } else if (child.nodeType === Node.ELEMENT_NODE) {
                    if (child.matches(".text-gradient")) {
                        child.classList.add("split-unit");
                        child.style.setProperty("--i", index);
                        index += 3;
                    } else {
                        walk(child);
                    }
                }
            });
        })(wrap);

        heading.dataset.split = direction;
    }

    // The split copies the heading's text, so it's skipped inside Studio's editor and preview
    // (the page sits in a frame there), where text changes after load. Published sites keep it.
    const inStudio = window.self !== window.top;
    const splitHeadings = inStudio ? [] : Array.from(document.querySelectorAll(headings)).filter(function (heading) {
        return !heading.closest(".hero");
    });
    splitHeadings.forEach(function (heading, i) {
        split(heading, letterDirections[i % letterDirections.length]);
    });

    function finish(el, delay) {
        // Hand the element back to its own styles once the reveal has played
        window.setTimeout(function () {
            el.removeAttribute("data-reveal");
            el.classList.remove("is-revealed");
            el.style.removeProperty("--reveal-delay");
        }, revealTime + delay + 100);
    }

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            observer.unobserve(el);
            el.classList.add("is-revealed");
            if (el.dataset.reveal) {
                finish(el, parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    items.concat(splitHeadings).forEach(function (el) {
        observer.observe(el);
    });

    window.BHRevealReady = true;
})();

// Floating sparkles: pause / play button (WCAG 2.2.2, Pause, Stop, Hide)
(function () {
    document.querySelectorAll("[data-sparkles-pause]").forEach(function (button) {
        const sparkles = button.parentElement.querySelector(".sparkles");
        if (!sparkles) return;

        button.addEventListener("click", function () {
            const paused = button.getAttribute("aria-pressed") !== "true";
            button.setAttribute("aria-pressed", String(paused));
            sparkles.classList.toggle("is-paused", paused);
        });
    });
})();
