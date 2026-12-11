export function initNavigation() {
    const header = document.querySelector(".site-header");
    const nav = document.getElementById("site-nav");
    const toggle = header.querySelector(".menu-toggle");
    const resume = header.querySelector(".resume-nav details");
    const desktop = window.matchMedia("(min-width: 48rem)");

    function setOpen(open) {
        toggle.setAttribute("aria-expanded", String(open));
        nav.toggleAttribute("data-open", open);
    }

    header.dataset.menuReady = "";
    toggle.hidden = false;
    toggle.addEventListener("click", () => setOpen(!nav.hasAttribute("data-open")));
    desktop.addEventListener("change", () => setOpen(false));

    header.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;
        if (resume.open) {
            resume.open = false;
            resume.querySelector("summary").focus();
        } else if (nav.hasAttribute("data-open")) {
            setOpen(false);
            toggle.focus();
        }
    });

    nav.addEventListener("click", event => {
        const link = event.target.closest("a");
        if (!link || !nav.hasAttribute("data-open")) return;

        setOpen(false);
        const section = document.getElementById(link.hash.slice(1));
        section?.setAttribute("tabindex", "-1");
        section?.focus({ preventScroll: true });
    });

    function markCurrent() {
        for (const link of nav.querySelectorAll("a")) {
            if (window.location.hash === link.hash) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        }
    }

    window.addEventListener("hashchange", markCurrent);
    markCurrent();
}
