/**
 * github.js
 * Consome a API pública do GitHub para buscar dados do perfil em tempo real
 */

async function loadGithub() {
    const container = document.getElementById("github-container"); // Verifique se o ID no HTML é esse
    
    if (!container) {
        console.error("Erro: ID 'github-container' não encontrado no index.html.");
        return;
    }

    // Coloque o seu usuário real do GitHub aqui (ex: "torvalds", "igorherculano")
    const username = "igorcoutinho1"; 

    try {
        // Faz a requisição ao vivo para os servidores do GitHub
        const response = await fetch(`https://api.github.com/users/${username}`);
        
        if (!response.ok) {
            throw new Error("Usuário não encontrado");
        }

        const user = await response.json();

        // Monta o card no estilo NOC/Terminal com os dados reais
        container.innerHTML = `
            <div class="card fade-in" style="display: flex; flex-wrap: wrap; align-items: center; gap: 1.5rem; border-left: 4px solid var(--success);">
                
                <!-- Avatar do GitHub -->
                <img src="${user.avatar_url}" alt="Foto de Perfil do GitHub" style="width: 100px; height: 100px; border-radius: 50%; border: 2px solid var(--success); box-shadow: 0 0 15px rgba(0, 230, 118, 0.3);">
                
                <!-- Informações -->
                <div style="flex: 1; min-width: 250px;">
                    <h3 style="color: var(--primary); margin-bottom: 5px; font-size: 1.5rem;">
                        ${user.name || user.login}
                    </h3>
                    
                    <p style="color: var(--text-secondary); margin-bottom: 12px; font-size: 0.95rem;">
                        ${user.bio || 'SysAdmin | Redes | Automação'}
                    </p>
                    
                    <div style="display: flex; gap: 1.5rem; font-size: 0.9rem; margin-bottom: 15px;">
                        <span style="color: var(--text);"><i data-lucide="users" style="width: 16px; vertical-align: middle; color: var(--success);"></i> <strong>${user.followers}</strong> Seguidores</span>
                        <span style="color: var(--text);"><i data-lucide="folder-git-2" style="width: 16px; vertical-align: middle; color: var(--primary);"></i> <strong>${user.public_repos}</strong> Repositórios</span>
                    </div>
                    
                    <!-- Botão para o perfil -->
                    <a href="${user.html_url}" target="_blank" class="btn" style="background: transparent; border: 1px solid var(--success); color: var(--success); padding: 0.5rem 1.2rem; border-radius: 50px; font-size: 0.9rem; display: inline-flex; align-items: center; gap: 8px;">
                        <i data-lucide="external-link" style="width: 16px;"></i> Acessar GitHub
                    </a>
                </div>
            </div>
        `;

        // Renderiza os ícones
        setTimeout(() => {
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }, 100);

    } catch (error) {
        console.error("Erro ao carregar dados do GitHub:", error);
        container.innerHTML = `<p style="color: var(--danger);">Não foi possível carregar os dados do GitHub no momento.</p>`;
    }
}