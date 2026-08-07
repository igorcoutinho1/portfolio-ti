/**
 * projects.js
 * Gerencia a busca e a renderização dos projetos via Fetch API.
 */

// Remova o fetch daqui, o main.js já fez isso!
async function loadProjects() {
    // 1. Verifica se o container existe no HTML
    const container = document.getElementById("projects-container"); 
    
    if (!container) {
        console.error("Erro: ID 'projects-container' não foi encontrado no seu index.html");
        return;
    }

    // 2. Acessa os dados globais que já foram carregados
    const projects = portfolio.projects; 

    // 3. Monta os cards lendo as chaves exatas do seu novo JSON
    container.innerHTML = projects.map(p => `
        <div class="project-card">
            <!-- Imagem do Projeto -->
            ${p.image ? `<img src="${p.image}" alt="${p.title}" style="width: 100%; border-radius: 8px; margin-bottom: 1rem;">` : ''}
            
            <h3>${p.title}</h3>
            <p>${p.description}</p>
            
            <!-- Lista de Tecnologias -->
            <div class="technologies" style="margin: 1rem 0; font-size: 0.9em; color: #888;">
                ${p.technologies ? p.technologies.join(' | ') : ''}
            </div>

            <!-- Botões de Link (github e demo) -->
            <div class="project-links" style="display: flex; gap: 10px; margin-top: 1rem;">
                ${p.github ? `<a href="${p.github}" target="_blank" class="btn">Acessar Repositório</a>` : ''}
                ${p.demo ? `<a href="${p.demo}" target="_blank" class="btn">Ver Demonstração</a>` : ''}
            </div>
        </div>
    `).join("");
}

