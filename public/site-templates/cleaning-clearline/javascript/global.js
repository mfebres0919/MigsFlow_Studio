// Clearline Cleaning: shared behavior

// Smooth scrolling (Lenis): mouse wheel and trackpad glide. Off with reduced motion;
// phone touch scrolling stays native. Elements with data-lenis-prevent scroll normally.
// In-page links (menu, buttons, back to top) glide to their section and stop below the header.
(function () {
    if (typeof window.Lenis !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new window.Lenis({
        lerp: 0.08,
        wheelMultiplier: 0.9
    });
    window.lenis = lenis;

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    document.addEventListener("click", function (event) {
        const link = event.target.closest('a[href^="#"]');
        if (!link || event.defaultPrevented) return;
        const id = link.getAttribute("href").slice(1);
        const target = id ? document.getElementById(id) : null;
        if (!target) return;

        event.preventDefault();
        const header = document.querySelector(".site-header");
        const offset = id === "top" ? 0 : -((header ? header.offsetHeight : 0) + 24);
        lenis.scrollTo(target, { offset: offset, duration: 1.4 });
        history.pushState(null, "", "#" + id);

        // Move keyboard focus too, so the next Tab continues from the new section
        if (!target.matches("a, button, input, select, textarea, [tabindex]")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
    });
})();

// Phone menu letters: each menu link's words are split into letters (for the
// letter-by-letter entrance in global.css). The full word stays in a hidden span
// for screen readers; the letters are hidden from them.
(function () {
    // Inside the Studio editor, keep the words whole so they can be edited
    if (window.self !== window.top) return;
    document.querySelectorAll(".site-nav__link").forEach(function (link, linkIndex) {
        const text = link.textContent.trim();
        if (!text || link.querySelector(".site-nav__letters")) return;
        link.textContent = "";
        const label = document.createElement("span");
        label.className = "visually-hidden";
        label.textContent = text;
        const letters = document.createElement("span");
        letters.className = "site-nav__letters";
        letters.setAttribute("aria-hidden", "true");
        Array.from(text).forEach(function (character, letterIndex) {
            const letter = document.createElement("span");
            letter.className = "site-nav__letter";
            letter.textContent = character;
            letter.style.setProperty("--letter-index", letterIndex);
            letters.appendChild(letter);
        });
        link.style.setProperty("--link-index", linkIndex);
        link.append(label, letters);
    });
    document.querySelectorAll(".site-nav__social li").forEach(function (item, index) {
        item.style.setProperty("--social-index", index);
    });
})();

// Phone menu: the toggle opens and closes the menu. Escape and choosing a link close it.
(function () {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.querySelector(".site-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
        toggle.setAttribute("aria-expanded", String(open));
        nav.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", function () {
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) setOpen(false);
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
            setOpen(false);
            toggle.focus();
        }
    });

    // Back to a desktop width: reset the phone menu
    window.matchMedia("(min-width: 56rem)").addEventListener("change", function () {
        setOpen(false);
    });
})();

// Header: scrolling down turns it into a floating, rounded bar; scrolling up
// (or being near the top of the page) snaps it back to full width.
(function () {
    const header = document.querySelector(".site-header");
    const topBar = document.querySelector(".top-bar");
    if (!header) return;

    let lastY = window.scrollY;
    let ticking = false;

    function update() {
        const y = window.scrollY;
        const nearTop = y < (topBar ? topBar.offsetHeight : 0) + 8;
        if (nearTop || y < lastY - 4) {
            header.classList.remove("is-floating");
        } else if (y > lastY + 4) {
            header.classList.add("is-floating");
        }
        if (Math.abs(y - lastY) > 4 || nearTop) lastY = y;
        ticking = false;
    }

    window.addEventListener("scroll", function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(update);
        }
    }, { passive: true });

    update();
})();

// Menu highlight: the link for the section on screen gets aria-current
// (styled as a green pill). Sections are found from the menu's own links,
// so adding a link and a matching section id is all it takes.
(function () {
    const links = Array.from(document.querySelectorAll(".site-nav__link[href^='#']"));
    const pairs = links
        .map(function (link) { return { link: link, section: document.getElementById(link.getAttribute("href").slice(1)) }; })
        .filter(function (pair) { return pair.section; });
    if (!pairs.length || !("IntersectionObserver" in window)) return;

    const visible = new Set();

    function highlight() {
        // The first section (in page order) crossing the middle of the screen wins
        const current = pairs.find(function (pair) { return visible.has(pair.section); });
        links.forEach(function (link) { link.removeAttribute("aria-current"); });
        if (current) current.link.setAttribute("aria-current", "true");
    }

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
        });
        highlight();
    }, { rootMargin: "-45% 0px -50% 0px" });

    pairs.forEach(function (pair) { observer.observe(pair.section); });
})();

// Scroll reveal: blocks marked data-reveal slide up (or in from the side with
// data-reveal="left"/"right") and fade in once when they come into view; blocks
// marked data-reveal-stagger bring their children in one at a time. The fade uses filter: opacity(), never opacity: 0, so the
// text always counts as visible for accessibility checkers.
(function () {
    // Inside the Studio editor everything stays visible: cards added there
    // after the page loads would otherwise never fade in
    if (window.self !== window.top) return;
    const items = document.querySelectorAll("[data-reveal], [data-reveal-stagger]");
    if (!items.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // data-reveal-stagger: number the children so they come in one at a time
    document.querySelectorAll("[data-reveal-stagger]").forEach(function (block) {
        Array.from(block.children).forEach(function (child, index) {
            child.style.setProperty("--reveal-index", index);
        });
    });

    document.documentElement.classList.add("has-reveal");
    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
        });
    }, { rootMargin: "0px 0px -10% 0px" });

    items.forEach(function (item) { observer.observe(item); });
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

// Footer year
document.querySelectorAll("[data-year]").forEach(function (year) {
    year.textContent = new Date().getFullYear();
});
