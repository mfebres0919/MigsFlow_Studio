// Clearline Cleaning: homepage behavior

// Services: on phones and tablets the cards slide sideways and stop in the
// center. One dot per card, plus back and next arrows (tap alternatives to
// swiping). The arrows wrap around: next on the last card goes to the first,
// back on the first goes to the last. Cards are read from the page each time,
// and again on Studio's "studio:list-change" event: the dots are rebuilt,
// copied ids are fixed, and with one card the arrows and dots hide.
(function () {
    const track = document.querySelector(".services__track");
    const dotsWrap = document.querySelector(".services__dots");
    const controls = document.querySelector(".services__controls");
    if (!track || !dotsWrap) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cards = [];
    let dots = [];
    let current = 0;
    let ticking = false;

    // Each card's title id must be unique (its link points at it with aria-describedby)
    function fixIds() {
        const seen = new Set();
        cards.forEach(function (card, index) {
            const title = card.querySelector(".service-card__title");
            const link = card.querySelector(".service-card__link");
            if (!title) return;
            if (!title.id || seen.has(title.id)) title.id = "service-card-" + (index + 1);
            seen.add(title.id);
            if (link) link.setAttribute("aria-describedby", title.id);
        });
    }

    function setup() {
        cards = Array.from(track.children);
        fixIds();
        dotsWrap.textContent = "";
        dots = cards.map(function (card, index) {
            const title = card.querySelector(".service-card__title");
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "services__dot";
            dot.dataset.index = index;
            dot.setAttribute("aria-label", "Show " + (title ? title.textContent.trim() : "card " + (index + 1)));
            dotsWrap.appendChild(dot);
            return dot;
        });
        if (controls) controls.hidden = cards.length < 2;
        update();
    }

    // Scroll so the card's center lines up with the slider's center
    function goTo(index) {
        if (!cards.length) return;
        const card = cards[(index + cards.length) % cards.length];
        const trackBox = track.getBoundingClientRect();
        const cardBox = card.getBoundingClientRect();
        track.scrollTo({
            left: track.scrollLeft + (cardBox.left - trackBox.left) - (track.clientWidth - cardBox.width) / 2,
            behavior: reduceMotion.matches ? "auto" : "smooth"
        });
    }

    dotsWrap.addEventListener("click", function (event) {
        const dot = event.target.closest(".services__dot");
        if (dot) goTo(Number(dot.dataset.index));
    });

    const prev = document.querySelector(".services__arrow--prev");
    const next = document.querySelector(".services__arrow--next");
    if (prev) prev.addEventListener("click", function () { goTo(current - 1); });
    if (next) next.addEventListener("click", function () { goTo(current + 1); });

    // The highlighted dot belongs to the card closest to the center
    function update() {
        const trackBox = track.getBoundingClientRect();
        const middle = trackBox.left + trackBox.width / 2;
        let best = 0;
        let bestDistance = Infinity;
        cards.forEach(function (card, index) {
            const box = card.getBoundingClientRect();
            const distance = Math.abs(box.left + box.width / 2 - middle);
            if (distance < bestDistance) {
                bestDistance = distance;
                best = index;
            }
        });
        current = best;
        dots.forEach(function (dot, i) {
            if (i === best) dot.setAttribute("aria-current", "true");
            else dot.removeAttribute("aria-current");
        });
        ticking = false;
    }

    track.addEventListener("scroll", function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(update);
        }
    }, { passive: true });

    track.addEventListener("studio:list-change", setup);
    setup();
})();

// Gallery: tapping a photo opens it larger in a dialog, with back/next
// buttons, left/right arrow keys, Escape or the backdrop to close. Focus goes
// back to the photo that was opened.
(function () {
    const grid = document.querySelector(".gallery__grid");
    const dialog = document.querySelector(".lightbox");
    if (!grid || !dialog || typeof dialog.showModal !== "function") return;

    const image = dialog.querySelector(".lightbox__image");
    const count = dialog.querySelector(".lightbox__count");
    let links = [];
    let current = 0;
    let opener = null;

    function show(index) {
        current = (index + links.length) % links.length;
        const link = links[current];
        const thumb = link.querySelector("img");
        // Studio (added by tools/mark-clearline.py): a replaced photo has no large version, so it shows itself
        const replaced = thumb && link.dataset.thumb && thumb.getAttribute("src") !== link.dataset.thumb;
        image.src = replaced ? (thumb.currentSrc || thumb.src) : link.getAttribute("href");
        image.alt = thumb ? thumb.alt : "";
        count.textContent = "Photo " + (current + 1) + " of " + links.length;
    }

    // One listener on the grid, and the photos are read when one is opened,
    // so photos added or removed in Studio work too
    grid.addEventListener("click", function (event) {
        const link = event.target.closest(".gallery__item");
        if (!link) return;
        event.preventDefault();
        links = Array.from(grid.querySelectorAll(".gallery__item"));
        opener = link;
        show(links.indexOf(link));
        dialog.classList.toggle("is-single", links.length < 2);
        dialog.showModal();
        if (window.lenis) window.lenis.stop();
    });

    dialog.querySelector(".lightbox__close").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector(".lightbox__prev").addEventListener("click", function () { show(current - 1); });
    dialog.querySelector(".lightbox__next").addEventListener("click", function () { show(current + 1); });

    dialog.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") show(current - 1);
        if (event.key === "ArrowRight") show(current + 1);
    });

    // A click on the dark backdrop (outside the photo and buttons) closes it
    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", function () {
        if (window.lenis) window.lenis.start();
        if (opener) opener.focus();
    });
})();

// Contact form: field checks and a thank-you message (not connected to a form service yet).
// Tabs at the top: "General Question", then one per service (same order as the service cards).
// A service tab makes it a quote request: the section gets .is-quote (CSS shows the quote fields
// and wording), the quote fields are switched on (so they're checked and sent) and the message
// becomes optional. A service card's "Get in touch" picks that service's tab.
(function () {
    const form = document.querySelector("#contact-form");
    if (!form) return;

    const section = form.closest(".contact");
    const errorBox = form.querySelector("#contact-error");
    const success = document.querySelector("[data-contact-success]");
    const quote = form.querySelector(".contact-quote");
    const message = form.querySelector("#contact-message");
    const general = form.querySelector(".contact-topic-general input");

    // Service tabs are read each time (Studio can add or remove them). A copied tab gets a
    // unique id, and each tab sends its visible name, so renaming a tab renames what's sent.
    function serviceTopics() {
        const seen = new Set();
        return Array.from(form.querySelectorAll(".contact-topic-services .contact-topic")).map(function (topic, index) {
            const input = topic.querySelector("input");
            const label = topic.querySelector("label");
            if (!input.id || seen.has(input.id)) input.id = "contact-topic-" + (index + 1);
            seen.add(input.id);
            if (label) {
                label.htmlFor = input.id;
                input.value = label.textContent.trim();
            }
            return input;
        });
    }

    function updateMode() {
        const isQuote = !general.checked;
        section.classList.toggle("is-quote", isQuote);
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

    // A service card's link picks the tab in the same position
    document.addEventListener("click", function (event) {
        const link = event.target.closest(".service-card__link");
        if (!link || form.hidden) return;
        const card = link.closest(".service-card");
        const cards = Array.from(card.parentElement.children);
        choose(serviceTopics()[cards.indexOf(card)]);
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

    serviceTopics();
    const topicList = form.querySelector(".contact-topic-services");
    if (topicList) topicList.addEventListener("studio:list-change", serviceTopics);
    updateMode();

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        clearError();
        serviceTopics();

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
        success.querySelector(".contact-success__title").focus();
    });
})();
