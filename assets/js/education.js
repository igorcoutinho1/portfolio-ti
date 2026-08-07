/**
 * education.js
 * Gerencia a renderização da seção de Formação / Cursos
 */

async function loadEducation() {
    // 1. Busca o contêiner no HTML
    const container = document.getElementById("education-container");
    
    if (!container) {
        console.error("Erro: ID 'education-container' não encontrado no index.html.");
        return;
    }

    // 2. Acessa os dados do JSON
    const educationData = portfolio.education;

    if (!educationData || educationData.length === 0) return;

    // 3. Monta os cards
    container.innerHTML = educationData.map(item => `
        <div class="card fade-in" style="border-left: 4px solid var(--primary); padding: 1.5rem;">
            <h3 style="color: var(--primary); margin-bottom: 8px;">
                <i data-lucide="graduation-cap" style="width: 20px; vertical-align: sub; margin-right: 5px;"></i>
                ${item.course}
            </h3>
            
            <div style="color: var(--text-secondary); font-size: 0.95rem; margin-bottom: 12px; font-weight: 500;">
                <span><i data-lucide="building" style="width: 16px; vertical-align: middle;"></i> ${item.institution}</span>
                <span style="margin: 0 8px;">|</span>
                <span><i data-lucide="calendar" style="width: 16px; vertical-align: middle;"></i> ${item.year}</span>
            </div>
            
            <p style="color: var(--text); font-size: 0.9rem; line-height: 1.6;">
                ${item.description}
            </p>
        </div>
    `).join("");

    // 4. Renderiza os ícones
    setTimeout(() => {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }, 100);
}