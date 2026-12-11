import { initNavigation } from "./navigation.js";
import { renderProjects } from "./projects.js";
import { renderTimeline } from "./timeline.js";
import { renderSkills } from "./skills.js";
import { initTerminal } from "./terminal/terminal.js";
import { element, hasValue, icon } from "./renderer.js";

const caseFields = [
    ["symptom", "Sintoma"],
    ["diagnosis", "Diagnóstico"],
    ["rootCause", "Causa raiz"],
    ["solution", "Solução"],
    ["result", "Resultado"]
];

function renderCases(records) {
    const items = records
        .filter(record => hasValue(record.title) && caseFields.every(([key]) => hasValue(record[key])) && record.technologies?.some(hasValue))
        .map(record => {
            const article = element("article", "case-card");
            const data = element("dl", "detail-list");
            for (const [key, label] of caseFields) data.append(element("dt", "", label), element("dd", "", record[key]));
            data.append(element("dt", "", "Tecnologias"), element("dd", "", record.technologies.filter(hasValue).join(", ")));
            article.append(element("h3", "", record.title), data);
            return article;
        });

    if (!items.length) return;
    document.getElementById("cases-container").replaceChildren(...items);
    document.getElementById("cases").hidden = false;
    for (const link of document.querySelectorAll("[data-cases-link]")) link.hidden = false;
}

function renderEducation(education) {
    if (![education?.institution, education?.year, education?.course, education?.status].every(hasValue)) return;

    document.getElementById("education-container").append(
        element("h3", "", education.course),
        element("p", "", education.institution + " · " + education.year + " · " + education.status)
    );
    document.getElementById("education").hidden = false;
}

function configureContact(contact) {
    if (hasValue(contact.email) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
        const email = element("a", "button", "E-mail");
        email.href = "mailto:" + contact.email;
        email.append(icon("external"));
        document.getElementById("contact-actions").append(email);
    }
}

function animateSections() {
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-entering");
            observer.unobserve(entry.target);
        }
    }, { threshold: 0.06 });
    for (const node of document.querySelectorAll(".section-heading, .stack-card")) observer.observe(node);
}

function initHeroMotion() {
    const hero = document.getElementById("hero");
    const lights = hero.querySelector(".rack-lights");
    const chooseLedColor = led => led.toggleAttribute("data-amber", Math.random() < 0.5);
    for (const led of lights.querySelectorAll("circle")) chooseLedColor(led);
    lights.addEventListener("animationiteration", event => {
        if (event.animationName === "rack-pulse") chooseLedColor(event.target);
    });

    let inView = false;
    const sync = () => hero.toggleAttribute("data-hero-active", inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        sync();
    });
    hero.dataset.heroMotion = "";
    observer.observe(hero);
    document.addEventListener("visibilitychange", sync);
}

async function readPortfolio() {
    try {
        const response = await fetch("data/profile.json");
        if (response.ok) return await response.json();
    } catch {
        // A apresentação, os links principais e os certificados já estão no HTML.
    }
    return null;
}

initNavigation();
initHeroMotion();

const portfolio = await readPortfolio();
configureContact(portfolio?.contact ?? {});
if (portfolio) {
    const timeline = [...(portfolio.timeline ?? [])].sort((first, second) =>
        (second.end || second.start || "").localeCompare(first.end || first.start || "") ||
        (second.start || "").localeCompare(first.start || "")
    );
    if (hasValue(portfolio.about)) document.getElementById("about-content").textContent = portfolio.about;
    renderProjects(portfolio.projects ?? []);
    renderTimeline(timeline, portfolio.areas ?? []);
    renderSkills(portfolio.skills ?? [], timeline, portfolio.projects ?? []);
    renderCases(portfolio.cases ?? []);
    renderEducation(portfolio.education);
    initTerminal({ ...portfolio, timeline });
}
animateSections();
