// Hero slideshow: slow crossfade between images with a zoom in / zoom out effect.
// The dots are built here, one per slide, so slides can be added or removed in the HTML
// (and again on Studio's "studio:list-change" event). With one slide the controls hide.
(function () {
    const hero = document.querySelector(".hero");
    if (!hero) return;

    const slideList = hero.querySelector(".hero-slides");
    const controls = hero.querySelector(".hero-controls");
    const dotList = hero.querySelector(".hero-dots");
    const prevButton = hero.querySelector("[data-hero-prev]");
    const nextButton = hero.querySelector("[data-hero-next]");
    const pauseButton = hero.querySelector("[data-hero-pause]");
    if (!slideList || !controls || !dotList) return;

    const styles = getComputedStyle(hero);
    const slideDuration = parseFloat(styles.getPropertyValue("--slide-duration")) * 1000;
    const fadeDuration = parseFloat(styles.getPropertyValue("--fade-duration")) * 1000;

    let slides = [];
    let dots = [];
    let current = 0;
    let timer = null;
    // Paused by the visitor (pause button), or by reduced-motion settings. Only the button un-pauses.
    let userPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function startZoom(slide) {
        slide.classList.remove("is-zooming");
        void slide.offsetWidth; // restart the CSS animation
        slide.classList.add("is-zooming");
    }

    function markDot(index, active) {
        if (!dots[index]) return;
        dots[index].classList.toggle("is-active", active);
        if (active) dots[index].setAttribute("aria-current", "true");
        else dots[index].removeAttribute("aria-current");
    }

    function goTo(index) {
        if (slides.length < 2) return;
        const next = (index + slides.length) % slides.length;
        if (next === current) return;

        const previous = slides[current];
        previous.classList.remove("is-active");
        window.setTimeout(function () {
            if (!previous.classList.contains("is-active")) previous.classList.remove("is-zooming");
        }, fadeDuration);

        slides[next].classList.add("is-active");
        startZoom(slides[next]);

        markDot(current, false);
        markDot(next, true);
        current = next;
    }

    function pause() {
        window.clearInterval(timer);
    }

    function play() {
        pause();
        if (userPaused || slides.length < 2) return;
        timer = window.setInterval(function () {
            goTo(current + 1);
        }, slideDuration);
    }

    function setUserPaused(paused) {
        userPaused = paused;
        hero.classList.toggle("is-paused", paused);
        pauseButton.setAttribute("aria-pressed", String(paused));
        play();
    }

    // Read the slides on the page and build one dot for each
    function setup() {
        slides = Array.from(slideList.querySelectorAll(".hero-slide"));
        if (current >= slides.length) current = 0;

        slides.forEach(function (slide, i) {
            slide.classList.toggle("is-active", i === current);
            if (i !== current) slide.classList.remove("is-zooming");
        });

        const label = dotList.dataset.dotLabel || "";
        dotList.replaceChildren();
        dots = slides.map(function (slide, i) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "hero-dot";
            dot.setAttribute("aria-label", (label + " " + (i + 1)).trim());
            dot.addEventListener("click", function () {
                goTo(i);
                play();
            });
            dotList.append(dot);
            return dot;
        });
        markDot(current, true);

        controls.hidden = slides.length < 2;
        if (slides[current]) startZoom(slides[current]);
        play();
    }

    pauseButton.addEventListener("click", function () {
        setUserPaused(!userPaused);
    });

    prevButton.addEventListener("click", function () {
        goTo(current - 1);
        play();
    });

    nextButton.addEventListener("click", function () {
        goTo(current + 1);
        play();
    });

    // Don't cycle while a hero link or button has keyboard focus
    hero.addEventListener("focusin", pause);
    hero.addEventListener("focusout", function (event) {
        if (!hero.contains(event.relatedTarget)) play();
    });

    document.addEventListener("visibilitychange", function () {
        if (document.hidden) pause();
        else play();
    });

    slideList.addEventListener("studio:list-change", setup);

    hero.classList.toggle("is-paused", userPaused);
    pauseButton.setAttribute("aria-pressed", String(userPaused));
    setup();
})();

// Before & after gallery: drag-to-compare slider, category filters, prev / next.
// Everything is read from the photos on the page each time, so photos can be added or removed
// (and again on Studio's "studio:list-change" event): the filter counts, the "1 / 3" counter and
// each slider's label (aria-labelledby its title) follow. Filters with no photos hide.
(function () {
    const gallery = document.querySelector(".gallery");
    if (!gallery) return;

    const viewer = gallery.querySelector(".gallery-viewer");
    const filterBar = gallery.querySelector(".gallery-filters");
    const pills = Array.from(gallery.querySelectorAll(".filter-pill")); // bar set up by global.js
    const controls = gallery.querySelector(".gallery-controls");
    const prevButton = gallery.querySelector("[data-gallery-prev]");
    const nextButton = gallery.querySelector("[data-gallery-next]");
    const currentLabel = gallery.querySelector("[data-gallery-current]");
    const totalLabel = gallery.querySelector("[data-gallery-total]");
    if (!viewer) return;

    let items = [];
    let visible = [];
    let current = 0;
    let filter = "all";

    function setPosition(item, value) {
        const range = item.querySelector(".ba-range");
        if (range) range.value = value;
        item.querySelector(".ba-compare").style.setProperty("--pos", value + "%");
    }

    function show(index) {
        items.forEach(function (item) {
            item.classList.remove("is-active");
        });
        if (!visible.length) return;
        current = (index + visible.length) % visible.length;
        const item = visible[current];
        setPosition(item, 50);
        item.classList.add("is-active");

        currentLabel.textContent = current + 1;
        totalLabel.textContent = visible.length;
        controls.hidden = visible.length < 2;
    }

    function applyFilter(name) {
        filter = name;
        pills.forEach(function (pill) {
            const isActive = pill.dataset.filter === name;
            pill.classList.toggle("is-active", isActive);
            pill.setAttribute("aria-pressed", String(isActive));
        });
        visible = items.filter(function (item) {
            return name === "all" || item.dataset.category === name;
        });
        show(0);
    }

    // Read the photos on the page: counts, labels, slider set-up
    function setup() {
        items = Array.from(viewer.querySelectorAll(".ba-item"));
        const usedIds = new Set();

        items.forEach(function (item, i) {
            // Each slider is named by its own title. Copied photos can carry a copied id, so fix those.
            const title = item.querySelector(".ba-title");
            const range = item.querySelector(".ba-range");
            if (title && range) {
                if (!title.id || usedIds.has(title.id)) title.id = "ba-title-" + (i + 1);
                usedIds.add(title.id);
                range.setAttribute("aria-labelledby", title.id);
            }
            if (range && !range.dataset.ready) {
                range.dataset.ready = "true";
                range.addEventListener("input", function () {
                    setPosition(item, range.value);
                });
            }
        });

        pills.forEach(function (pill) {
            const name = pill.dataset.filter;
            const count = name === "all"
                ? items.length
                : items.filter(function (item) { return item.dataset.category === name; }).length;
            const countBox = pill.querySelector(".filter-pill-count");
            if (countBox) countBox.textContent = count;
            pill.hidden = name !== "all" && count === 0;
        });
        // Filters only help with 2 or more photos
        if (filterBar) filterBar.closest(".filter-bar").hidden = items.length < 2;

        const activePill = pills.find(function (pill) { return pill.dataset.filter === filter; });
        applyFilter(activePill && !activePill.hidden ? filter : "all");
    }

    pills.forEach(function (pill) {
        pill.addEventListener("click", function () {
            applyFilter(pill.dataset.filter);
        });
    });

    prevButton.addEventListener("click", function () {
        show(current - 1);
    });

    nextButton.addEventListener("click", function () {
        show(current + 1);
    });

    viewer.addEventListener("studio:list-change", setup);
    setup();
})();

// Contact form: field checks and a thank-you message (not connected to a form service yet).
// Tabs at the top: "General Question", then one per service (same order as the service cards).
// A cleaning tab makes it a quote request: CSS shows the quote fields and wording; here the quote fields
// are switched on (so they're checked and sent) and the message becomes optional.
(function () {
    const form = document.querySelector("#contact-form");
    if (!form) return;

    const errorBox = form.querySelector("#contact-error");
    const success = document.querySelector("[data-contact-success]");
    const quote = form.querySelector(".contact-quote");
    const message = form.querySelector("#contact-message");
    const general = form.querySelector(".contact-topic-general input");

    function serviceTopics() {
        return Array.from(form.querySelectorAll(".contact-topic-services input"));
    }

    function updateMode() {
        const isQuote = !general.checked;
        if (quote) quote.disabled = !isQuote;
        message.required = !isQuote;
        clearError();
    }

    function choose(input) {
        if (!input || input.checked) return;
        input.checked = true;
        updateMode();
    }

    form.addEventListener("change", function (event) {
        if (event.target.name === "topic") updateMode();
    });

    // "Get a … Quote" links: a service card's link picks that service's tab (same position in the list);
    // other quote buttons pick the first service, unless a cleaning tab is already chosen.
    document.addEventListener("click", function (event) {
        const link = event.target.closest('a[href="#contact"]');
        if (!link || form.hidden) return;
        const panel = link.closest(".services-panel");
        if (panel) {
            const panels = Array.from(panel.parentElement.querySelectorAll(".services-panel"));
            choose(serviceTopics()[panels.indexOf(panel)]);
        } else if (link.hasAttribute("data-quote-link") && general.checked) {
            choose(serviceTopics()[0]);
        }
    });

    function clearError() {
        errorBox.textContent = "";
        form.querySelectorAll('[aria-invalid="true"]').forEach(function (field) {
            field.removeAttribute("aria-invalid");
            field.removeAttribute("aria-describedby");
        });
    }

    form.addEventListener("input", function (event) {
        if (event.target.getAttribute("aria-invalid")) clearError();
    });

    updateMode();

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        clearError();

        const invalid = Array.from(form.querySelectorAll("[required]")).find(function (field) {
            return !field.matches(":disabled") && !field.checkValidity();
        });
        if (invalid) {
            errorBox.textContent = invalid.dataset.error;
            invalid.setAttribute("aria-invalid", "true");
            invalid.setAttribute("aria-describedby", "contact-error");
            invalid.focus();
            return;
        }
        if (form.elements["company-website"].value) return; // bot

        // TODO: send to the form service once it's connected.
        form.hidden = true;
        success.hidden = false;
        success.querySelector(".contact-success-title").focus();
    });
})();

// Services tabs: pick a service, its card shows. Arrow keys move between tabs (WAI-ARIA tabs pattern).
// Tabs and cards are paired by their order on the page, so services can be added or removed
// (and again on Studio's "studio:list-change" event). The tab numbers come from a CSS counter.
// With one service the tab row hides and the card fills the width.
(function () {
    const list = document.querySelector("[data-services-tablist]");
    if (!list) return;

    const container = list.closest(".services-tabs");
    const panelList = container.querySelector(".services-panels");
    const wide = window.matchMedia("(min-width: 64rem)");

    let tabs = [];
    let panels = [];

    // Read the tabs and cards on the page and pair them up by order. Copied services can carry
    // copied ids, so give those new ones (each tab must point at its own card).
    function read() {
        tabs = Array.from(list.querySelectorAll('[role="tab"]'));
        panels = Array.from(panelList.querySelectorAll(".services-panel"));
        const used = new Set();
        tabs.forEach(function (tab, i) {
            const panel = panels[i];
            if (!panel) return;
            if (!tab.id || used.has(tab.id)) tab.id = "services-tab-" + (i + 1);
            used.add(tab.id);
            if (!panel.id || used.has(panel.id)) panel.id = "services-panel-" + (i + 1);
            used.add(panel.id);
            tab.setAttribute("aria-controls", panel.id);
            panel.setAttribute("aria-labelledby", tab.id);
        });
    }

    function activeIndex() {
        return Math.max(0, tabs.findIndex(function (tab) {
            return tab.classList.contains("is-active");
        }));
    }

    // Switching cards: the old card fades out quickly, then the new one fades in (CSS animations).
    // With reduced motion, or on first setup, the card swaps at once.
    const motionOK = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let swapTimer = null;

    function showPanel(index, animate) {
        clearTimeout(swapTimer);
        panels.forEach(function (panel) { panel.classList.remove("is-leaving"); });
        const current = panels.find(function (panel, i) { return !panel.hidden && i !== index; });
        function swap() {
            panels.forEach(function (panel, i) { panel.hidden = i !== index; });
        }
        if (!animate || !motionOK.matches || !current) {
            swap();
            return;
        }
        current.classList.add("is-leaving");
        swapTimer = setTimeout(function () {
            current.classList.remove("is-leaving");
            swap();
        }, 200);
    }

    function select(index, moveFocus, scroll, animate) {
        tabs.forEach(function (tab, i) {
            const isActive = i === index;
            tab.classList.toggle("is-active", isActive);
            tab.setAttribute("aria-selected", String(isActive));
            tab.tabIndex = isActive ? 0 : -1;
        });
        showPanel(index, animate !== false);
        if (moveFocus) tabs[index].focus();
        // Phones: keep the chosen pill in view inside the swipeable row
        if (scroll !== false && !wide.matches && tabs[index]) {
            list.scrollTo({ left: tabs[index].offsetLeft - list.offsetLeft - 16, behavior: "smooth" });
        }
        updateArrows();
    }

    function setOrientation() {
        list.setAttribute("aria-orientation", wide.matches ? "vertical" : "horizontal");
    }

    list.addEventListener("click", function (event) {
        const tab = event.target.closest('[role="tab"]');
        if (tab) select(tabs.indexOf(tab), false);
    });

    list.addEventListener("keydown", function (event) {
        const current = tabs.indexOf(document.activeElement);
        if (current === -1) return;
        let next = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % tabs.length;
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (current - 1 + tabs.length) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next === null) return;
        event.preventDefault();
        select(next, true);
    });

    wide.addEventListener("change", setOrientation);
    setOrientation();

    // Phones: previous / next buttons around the swipeable pill row (hidden on desktop by CSS)
    const nav = document.createElement("div");
    nav.className = "services-tabs-nav";
    list.before(nav);
    function arrow(direction) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "scroll-arrow services-tabs-arrow";
        button.setAttribute("aria-label", direction < 0 ? "Previous service" : "Next service");
        button.innerHTML = direction < 0
            ? '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 6-6 6 6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        button.addEventListener("click", function () {
            const next = activeIndex() + direction;
            if (next >= 0 && next < tabs.length) select(next, false);
        });
        return button;
    }
    const prevArrow = arrow(-1);
    const nextArrow = arrow(1);
    nav.append(prevArrow, list, nextArrow);

    function updateArrows() {
        const current = activeIndex();
        prevArrow.disabled = current <= 0;
        nextArrow.disabled = current >= tabs.length - 1;
    }

    function setup() {
        read();
        const single = tabs.length < 2;
        nav.hidden = single;
        container.classList.toggle("is-single", single);
        if (tabs.length) select(Math.min(activeIndex(), tabs.length - 1), false, false, false);
    }

    list.addEventListener("studio:list-change", setup);
    panelList.addEventListener("studio:list-change", setup);

    // The cards' photos are lazy-loaded, and a hidden card's photo never starts loading, so it would pop in
    // after the click. Once the section is close, start loading every card's photo.
    let photosWanted = false;
    function preloadPhotos() {
        photosWanted = true;
        panelList.querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
    }
    if ("IntersectionObserver" in window) {
        const photoObserver = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) {
                photoObserver.disconnect();
                preloadPhotos();
            }
        }, { rootMargin: "600px 0px" });
        photoObserver.observe(container);
    } else {
        preloadPhotos();
    }
    // Cards added later (in Studio) get the same treatment
    panelList.addEventListener("studio:list-change", function () {
        if (photosWanted) preloadPhotos();
    });

    list.hidden = false;
    container.classList.add("is-enhanced");
    setup();
})();

// Service area map: the Google Map is a heavy embed, so its address is set only when the visitor scrolls near it.
// The frame and its title are in the HTML; it stays hidden until the map has loaded.
(function () {
    const map = document.querySelector("[data-map-src]");
    if (!map) return;

    function load() {
        const frame = map.querySelector("iframe");
        if (!frame) return;
        frame.addEventListener("load", function () {
            frame.hidden = false;
            map.classList.add("is-loaded");
        });
        frame.src = map.dataset.mapSrc;
    }

    if (!("IntersectionObserver" in window)) {
        load();
        return;
    }

    const observer = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
            observer.disconnect();
            load();
        }
    }, { rootMargin: "400px 0px" });
    observer.observe(map);
})();
