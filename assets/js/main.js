/* ======================================================
   PORTFÓLIO - IGOR HERCULANO
   MAIN.JS
====================================================== */

"use strict";

/* ==========================================
   ESTADO DA APLICAÇÃO
========================================== */

const portfolio = {
    profile: {},
    skills: [],
    projects: [],
    certificates: [],
    timeline: [],
    education: [],
    socials: {},
    stats: {}
};

/* ==========================================
   HELPERS
========================================== */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

/* ==========================================
   CARREGAR JSON
========================================== */

async function loadJSON(file) {
    try {
        const response = await fetch(file);
        if (!response.ok)
            throw new Error(`Erro ao carregar ${file}`);
        return await response.json();
    } catch (error) {
        console.error(error);
        return null;
    }
}

/* ==========================================
   CARREGAR DADOS
========================================== */

async function loadData() {
    const [
        profile,
        skills,
        projects,
        certificates,
        timeline,
        education,
        socials,
        stats
    ] = await Promise.all([
        loadJSON("data/profile.json"),
        loadJSON("data/skills.json"),
        loadJSON("data/projects.json"),
        loadJSON("data/certificates.json"),
        loadJSON("data/timeline.json"),
        loadJSON("data/education.json"),
        loadJSON("data/socials.json"),
        loadJSON("data/stats.json")
    ]);

    portfolio.profile = profile || {};
    portfolio.skills = skills || [];
    portfolio.projects = projects || [];
    portfolio.certificates = certificates || [];
    portfolio.timeline = timeline || [];
    portfolio.education = education || [];
    portfolio.socials = socials || {};
    portfolio.stats = stats || {};
}

/* ==========================================
   MENU MOBILE
========================================== */

function initMenu() {
    const button = $("#menu-toggle");
    const menu = $(".menu");

    if (!button || !menu) return;

    button.addEventListener("click", () => {
        button.classList.toggle("active");
        menu.classList.toggle("active");
    });

    menu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            menu.classList.remove("active");
            button.classList.remove("active");
        });
    });
}

/* ==========================================
   LOADING
========================================== */

function hideLoading() {
    const loading = $("#loading-screen");
    if (!loading) return;

    setTimeout(() => {
        loading.style.opacity = "0";
        setTimeout(() => {
            loading.remove();
        }, 500);
    }, 800);
}

/* ==========================================
   NAVBAR
========================================== */

function navbarScroll() {
    const navbar = $(".navbar");
    if (!navbar) return;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 40)
            navbar.classList.add("scrolled");
        else
            navbar.classList.remove("scrolled");
    });
}

/* ==========================================
   COPIAR EMAIL
========================================== */

function copyEmail() {
    const btn = $("#copy-email");
    if (!btn) return;

    btn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(
                portfolio.socials.email || "seu.email@exemplo.com"
            );

            btn.innerHTML = "Email copiado!";
            setTimeout(() => {
                btn.innerHTML = "Copiar Email";
            }, 2500);
        } catch (e) {
            console.error(e);
        }
    });
}

/* ==========================================
   INICIALIZAÇÃO
========================================== */

async function init() {
    try {
        await loadData();
        initMenu();
        navbarScroll();
        copyEmail();

        // Aciona as novas funções de forma global, se elas existirem
        if (typeof loadProjects === "function") await loadProjects();
        if (typeof loadSkills === "function") await loadSkills();
        if (typeof loadTimeline === "function") await loadTimeline();
        if (typeof loadCertificates === "function") await loadCertificates();
        if (typeof initContact === "function") initContact();
        if (typeof loadAbout === "function") await loadAbout();
        if (typeof loadProjects === "function") await loadProjects();
        if (typeof loadEducation === "function") await loadEducation();
        if (typeof loadGithub === "function") await loadGithub();
        if (typeof loadLinkedin === "function") await loadLinkedin();
        console.log("Portfolio iniciado.");
        console.table(portfolio);
    } catch (error) {
        console.error("Erro na inicialização:", error);
    } finally {
        hideLoading();
    }
}

/* ==========================================
   DOM READY
========================================== */

document.addEventListener("DOMContentLoaded", init);