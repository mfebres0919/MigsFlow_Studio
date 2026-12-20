// Runs in <head> before the page draws (handbook Section 3, exception 4):
// 1. Applies a saved dark-mode choice, so there's no flash of the light theme. Light is the default.
// 2. Turns on scroll animations early (class "reveal-on"), so content doesn't flash in and then hide.
//    Skipped for reduced motion. If global.js never finishes, a 3-second safety switch shows everything.
(function () {
    const root = document.documentElement;

    try {
        if (localStorage.getItem("bh-theme") === "dark") {
            root.setAttribute("data-theme", "dark");
        }
    } catch (error) {
        // Storage blocked: stay on the light theme
    }

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion && "IntersectionObserver" in window) {
        root.classList.add("reveal-on");
        window.setTimeout(function () {
            if (!window.BHRevealReady) root.classList.remove("reveal-on");
        }, 3000);
    }
})();

// Studio (added by tools/mark-brighthaven.py): dark mode switched off = light only.
(function () {
    const root = document.documentElement;
    const lightOnly = function () {
        if (root.getAttribute("data-dark-mode") === "off" && root.hasAttribute("data-theme")) root.removeAttribute("data-theme");
    };
    lightOnly();
    new MutationObserver(lightOnly).observe(root, { attributes: true, attributeFilter: ["data-dark-mode", "data-theme"] });
})();
