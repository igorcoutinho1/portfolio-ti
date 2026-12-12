function focusSection(section) {
    const target = section?.querySelector("h1, h2") ?? section;
    if (!target) return;
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
}

function initFloatingNavigation() {
    const floating = document.getElementById("floating-navigation");
    const dock = document.getElementById("section-dock");
    const links = document.getElementById("dock-links");
    const toggle = dock.querySelector(".dock-toggle");
    const wide = window.matchMedia("(min-width: 84rem) and (min-height: 40rem)");
    const hero = document.getElementById("hero");
    const sections = new Map([...links.querySelectorAll("a")]
        .map(link => [document.getElementById(link.hash.slice(1)), link])
        .filter(([section]) => section));

    function setOpen(open) {
        toggle.setAttribute("aria-expanded", String(open));
        links.toggleAttribute("data-open", open);
    }

    toggle.addEventListener("click", () => setOpen(!links.hasAttribute("data-open")));
    wide.addEventListener("change", () => {
        const currentFocus = document.activeElement;
        setOpen(false);
        if (wide.matches && toggle === currentFocus) links.querySelector("a").focus();
        else if (!wide.matches && links.contains(currentFocus)) toggle.focus();
    });

    dock.addEventListener("keydown", event => {
        if (event.key === "Escape" && links.hasAttribute("data-open")) {
            setOpen(false);
            toggle.focus();
        }
    });
    dock.addEventListener("focusout", event => {
        if (!dock.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener("click", event => {
        if (links.hasAttribute("data-open") && !dock.contains(event.target)) setOpen(false);
    });
    floating.addEventListener("click", event => {
        const link = event.target.closest("a");
        if (!link || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

        setOpen(false);
        const section = document.getElementById(link.hash.slice(1));
        // Deixe o navegador resolver a âncora antes de mover o foco para o título.
        window.requestAnimationFrame(() => focusSection(section));
    });

    const visibility = new IntersectionObserver(([entry]) => {
        const show = entry.boundingClientRect.bottom < (entry.rootBounds?.top ?? 0);
        if (!show) {
            setOpen(false);
            if (floating.contains(document.activeElement)) focusSection(hero);
        }
        floating.hidden = !show;
    }, { rootMargin: "-68px 0px 0px" });
    visibility.observe(hero.querySelector(".hero-actions"));

    const inView = new Set();
    const footer = document.querySelector(".footer");
    const anchorOffset = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const activeSection = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.intersectionRatio >= 0.01) inView.add(entry.target);
            else inView.delete(entry.target);
        }
        const current = inView.has(footer)
            ? document.getElementById("contact")
            : [...sections.keys()].find(section => inView.has(section));
        for (const [section, link] of sections) {
            if (section === current) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
        }
    }, { rootMargin: `${-anchorOffset}px 0px 0px`, threshold: 0.01 });
    for (const section of sections.keys()) activeSection.observe(section);
    activeSection.observe(footer);
}

export function initNavigation() {
    const header = document.querySelector(".site-header");
    const nav = document.getElementById("site-nav");
    const toggle = header.querySelector(".menu-toggle");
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
        if (event.key === "Escape" && nav.hasAttribute("data-open")) {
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
    initFloatingNavigation();
}
