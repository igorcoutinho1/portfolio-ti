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

    const resume = document.getElementById("curriculo");
    resume.querySelector("details").hidden = contact.resumeAvailable === true;
    resume.querySelector("a[download]").hidden = contact.resumeAvailable !== true;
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
    for (const node of document.querySelectorAll(".section-heading")) observer.observe(node);
}

function initRackMotion() {
    const hero = document.getElementById("hero");
    const button = hero.querySelector(".rack-motion");
    const label = button.querySelector("span");
    const icon = button.querySelector("use");
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");

    function syncPreference() {
        hero.toggleAttribute("data-rack-motion", motion.matches);
        button.hidden = !motion.matches;
    }

    button.addEventListener("click", () => {
        const paused = hero.toggleAttribute("data-rack-paused");
        label.textContent = paused ? "Retomar animação" : "Pausar animação";
        icon.setAttribute("href", paused ? "#icon-play" : "#icon-pause");
    });

    const observer = new IntersectionObserver(([entry]) => {
        hero.toggleAttribute("data-rack-visible", entry.isIntersecting);
    });
    observer.observe(hero);
    motion.addEventListener("change", syncPreference);
    syncPreference();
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
animateSections();
initRackMotion();

const portfolio = await readPortfolio();
configureContact(portfolio?.contact ?? {});
if (portfolio) {
    if (hasValue(portfolio.about)) document.getElementById("about-content").textContent = portfolio.about;
    renderProjects(portfolio.projects ?? []);
    renderTimeline(portfolio.timeline ?? [], portfolio.areas ?? []);
    renderSkills(portfolio.skills ?? []);
    renderCases(portfolio.cases ?? []);
    renderEducation(portfolio.education);
    initTerminal(portfolio);
}
