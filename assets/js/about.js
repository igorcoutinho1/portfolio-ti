/**
 * about.js
 * Gerencia a renderização da seção Sobre Mim
 */

async function loadAbout() {
    const container = document.getElementById("about-content");
    
    if (!container) {
        console.error("Erro: ID 'about-content' não encontrado.");
        return;
    }

    // Pega os dados que o main.js já carregou na memória
    const profile = portfolio.profile;

    // Se o JSON estiver vazio ou não carregar, não faz nada
    if (!profile || Object.keys(profile).length === 0) return;

    container.innerHTML = `
        <div class="card fade-in" style="padding: 2rem; border-left: 4px solid var(--blue);">
            <h3 style="margin-bottom: 1rem; color: var(--blue);">Olá, eu sou ${profile.name}</h3>
            <p style="line-height: 1.8; margin-bottom: 1.5rem; font-size: 1.05rem;">
                ${profile.about}
            </p>
            <div class="about-details" style="display: flex; gap: 2rem; flex-wrap: wrap; color: var(--text-muted);">
                <span><i data-lucide="map-pin" style="width: 18px; vertical-align: middle;"></i> ${profile.location}</span>
                <span><i data-lucide="briefcase" style="width: 18px; vertical-align: middle;"></i> ${profile.role}</span>
            </div>
        </div>
    `;

    // Garante que os ícones do Lucide carreguem dentro deste novo bloco
    setTimeout(() => {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }, 100);
}