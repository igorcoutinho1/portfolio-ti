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
  document.querySelector("#skills").hidden = false;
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
  document.getElementById(sectionId).hidden = false;
  document.querySelectorAll('nav a[href="#' + sectionId + '"]').forEach(link => { link.hidden = false; });
}

const themeButton = document.querySelector(".theme-toggle");
function applyTheme(theme) {
  const light = theme === "light";
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = light ? "#f7f5f0" : "#151718";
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

const mobileMenu = document.querySelector(".mobile-menu");
mobileMenu.querySelectorAll("nav a").forEach(link => {
  link.addEventListener("click", () => { mobileMenu.open = false; });
});
mobileMenu.addEventListener("keydown", event => {
  if (event.key === "Escape" && mobileMenu.open) {
    mobileMenu.open = false;
    mobileMenu.querySelector("summary").focus();
  }
});

initTerminal(portfolio);

await Promise.all(Object.entries(portfolio).map(async ([name, fallback]) => {
  portfolio[name] = await loadData(name, fallback);
}));
if (portfolio.profile.about) document.querySelector("#about-content").textContent = portfolio.profile.about;
renderSkills(portfolio.skills);
renderHistory("experience", "timeline-container", portfolio.timeline, { title: "role", institution: "company", date: "period" });
renderProjects(portfolio.projects);
renderCertificates(portfolio.certificates);
renderHistory("education", "education-container", portfolio.education, { title: "course", institution: "institution", date: "year" });
