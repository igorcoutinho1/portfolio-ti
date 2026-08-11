/**
 * github.js
 * Consome a API pública do GitHub para buscar dados do perfil em tempo real
 */

async function loadGithub() {
    const container = document.getElementById("github-container");
    
    if (!container) return;

    const username = "igorcoutinho1"; 

    try {
        const response = await fetch(`https://api.github.com/users/${username}`);
        
        if (!response.ok) throw new Error("Usuário não encontrado");

        const user = await response.json();

        container.innerHTML = `
            <div class="card fade-in profile-banner-card" style="border-left: 4px solid var(--success);">
                
                <img src="${user.avatar_url}" alt="Foto de Perfil do GitHub" class="profile-banner-avatar" style="border: 2px solid var(--success); box-shadow: 0 0 15px rgba(0, 230, 118, 0.3);">
                
                <div class="profile-banner-info">
                    <h3>${user.name || user.login}</h3>
                    
                    <p>${user.bio || 'SysAdmin | Redes | Automação'}</p>
                    
                    <div class="profile-banner-stats">
                        <span style="color: var(--text);"><i data-lucide="users" style="width: 16px; vertical-align: middle; color: var(--success);"></i> <strong>${user.followers}</strong> Seguidores</span>
                        <span style="color: var(--text);"><i data-lucide="folder-git-2" style="width: 16px; vertical-align: middle; color: var(--primary);"></i> <strong>${user.public_repos}</strong> Repositórios</span>
                    </div>
                    
                    <a href="${user.html_url}" target="_blank" class="btn" style="background: transparent; border: 1px solid var(--success); color: var(--success); padding: 0.5rem 1.2rem; border-radius: 50px; font-size: 0.9rem; display: inline-flex; align-items: center; gap: 8px; text-decoration: none;">
                        <i data-lucide="external-link" style="width: 16px;"></i> Acessar GitHub
                    </a>
                </div>
            </div>
        `;

        setTimeout(() => {
            if (typeof lucide !== 'undefined') lucide.createIcons();
        }, 100);

    } catch (error) {
        console.error("Erro ao carregar dados do GitHub:", error);
        container.innerHTML = `<p style="color: var(--danger);">Não foi possível carregar os dados do GitHub no momento.</p>`;
    }
}