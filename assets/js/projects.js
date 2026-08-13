/**
 * projects.js
 * Gerencia a busca e a renderização dos projetos.
 */

async function loadProjects() {
    const container = document.getElementById("projects-container"); 
    
    if (!container) return;

    const projects = portfolio.projects; 

    container.innerHTML = projects.map(p => `
        <div class="project-card card fade-in">
            
            <!-- Imagem Envelopada (Para o zoom funcionar perfeitamente) -->
            ${p.image ? `
            <div class="project-img-wrapper">
                <img src="${p.image}" alt="${p.title}" class="project-img">
            </div>
            ` : ''}
            
            <!-- Conteúdo -->
            <div class="project-content">
                <h3>${p.title}</h3>
                <p>${p.description}</p>
                
                <div class="technologies">
                    ${p.technologies ? p.technologies.join(' <span style="color: var(--primary);">•</span> ') : ''}
                </div>
            </div>

            <!-- Botões Fixos no Rodapé (Agora 100% funcionais com z-index) -->
            <div class="project-links">
                ${p.github ? `<a href="${p.github}" target="_blank" rel="noopener noreferrer" class="btn btn-neon-green" style="position: relative; z-index: 10;"><i data-lucide="github"></i> Acessar Repositório</a>` : ''}
                ${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener noreferrer" class="btn" style="position: relative; z-index: 10;"><i data-lucide="external-link"></i> Ver Demonstração</a>` : ''}
            </div>
        </div>
    `).join("");

    setTimeout(() => {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }, 100);
}