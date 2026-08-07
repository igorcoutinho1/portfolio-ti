/* O novo app.js (sem imports) */
document.addEventListener("DOMContentLoaded", () => {
    // Executa cada função se ela existir
    if (typeof initParticles === "function") initParticles();
    if (typeof loadProjects === "function") loadProjects();
    if (typeof loadSkills === "function") loadSkills();
    if (typeof initScrollReveal === "function") initScrollReveal();
});