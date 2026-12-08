import { element } from "./renderer.js";
import { renderProjects } from "./projects.js";
import { renderCertificates } from "./certificates.js";
import { initTerminal } from "./terminal/terminal.js";

const portfolio = { profile: {}, projects: [], certificates: [], timeline: [], education: [], skills: [] };

async function loadData(name, fallback) {
  try {
    const response = await fetch("data/" + name + ".json");
    if (!response.ok) return fallback;
    const data = await response.json();
    return Array.isArray(fallback) === Array.isArray(data) && data ? data : fallback;
  } catch {
    return fallback;
  }
}

function renderSkills(skills) {
  if (!skills.length) return;
  const rows = skills.map(group => {
    const row = element("div", "", { className: "skill-row" });
    row.append(
      element("dt", group.category),
      element("dd", group.skills.map(skill => skill.name ?? skill).join(", "))
    );
    return row;
  });
  document.querySelector("#skills-container").replaceChildren(...rows);
  showSection("skills");
}

function showSection(id) {
  document.getElementById(id).hidden = false;
  document.querySelector('#site-nav a[href="#' + id + '"]').hidden = false;
}

function renderHistory(sectionId, containerId, entries, keys) {
  if (!entries.length) return;
  const rows = entries.map(entry => {
    const article = element("article", "", { className: "metadata-row" });
    article.append(
      element("h3", entry[keys.title]),
      element("p", [entry[keys.institution], entry[keys.date]].filter(Boolean).join(" · "), { className: "meta" })
    );
    if (entry.description) article.append(element("p", entry.description));
    return article;
  });
  document.getElementById(containerId).replaceChildren(...rows);
  showSection(sectionId);
}

const themeButton = document.querySelector(".theme-toggle");
function applyTheme(theme) {
  const light = theme === "light";
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = light ? "#f5f8fd" : "#0b1220";
  themeButton.textContent = light ? "Tema escuro" : "Tema claro";
  themeButton.setAttribute("aria-pressed", String(light));
}
try {
  applyTheme(localStorage.getItem("portfolio-theme") === "light" ? "light" : "dark");
} catch {
  applyTheme("dark");
}
themeButton.hidden = false;
themeButton.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(theme);
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // The theme still works when browser storage is unavailable.
  }
});

const siteNav = document.getElementById("site-nav");
const menuButton = document.querySelector(".menu-toggle");
const sidebar = document.querySelector(".site-sidebar");
function setMenuOpen(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  siteNav.toggleAttribute("data-open", open);
}
menuButton.hidden = false;
sidebar.dataset.menuReady = "";
menuButton.addEventListener("click", () => setMenuOpen(!siteNav.hasAttribute("data-open")));
siteNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    if (!siteNav.hasAttribute("data-open")) return;
    setMenuOpen(false);
    if (menuButton.getClientRects().length) menuButton.focus({ preventScroll: true });
  });
});
sidebar.addEventListener("keydown", event => {
  if (event.key === "Escape" && siteNav.hasAttribute("data-open")) {
    setMenuOpen(false);
    menuButton.focus();
  }
});

function markCurrentSection() {
  const hash = window.location.hash || "#hero";
  siteNav.querySelectorAll("a").forEach(link => {
    if (link.hash === hash) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", markCurrentSection);
markCurrentSection();

function renderCounts() {
  const counts = document.querySelector(".portfolio-counts");
  counts.querySelectorAll("[data-count]").forEach(link => {
    const total = portfolio[link.dataset.count].length;
    link.querySelector("strong").textContent = total;
    link.hidden = total === 0;
  });
  counts.hidden = !counts.querySelector("a:not([hidden])");
}

await Promise.all(Object.entries(portfolio).map(async ([name, fallback]) => {
  portfolio[name] = await loadData(name, fallback);
}));
if (portfolio.profile.about) document.querySelector("#about-content").textContent = portfolio.profile.about;
renderSkills(portfolio.skills);
renderHistory("experience", "timeline-container", portfolio.timeline, { title: "role", institution: "company", date: "period" });
renderProjects(portfolio.projects);
renderCertificates(portfolio.certificates);
renderHistory("education", "education-container", portfolio.education, { title: "course", institution: "institution", date: "year" });
renderCounts();
initTerminal(portfolio);
