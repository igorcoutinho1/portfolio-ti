/**
 * linkedin.js
 * Renderiza o card do LinkedIn com a mesma proporção
 */

async function loadLinkedin() {
    const container = document.getElementById("linkedin-container");
    
    if (!container) return;

    const linkedinUrl = "https://linkedin.com/in/igorhcoutinho";
    const profilePic = "assets/images/profile/profile.jpg";

    container.innerHTML = `
        <div class="card fade-in profile-banner-card" style="border-left: 4px solid #0A66C2;">
            
            <img src="${profilePic}" alt="Igor Coutinho" class="profile-banner-avatar" style="border: 2px solid #0A66C2; box-shadow: 0 0 15px rgba(10, 102, 194, 0.3);">
            
            <div class="profile-banner-info">
                <h3>Igor Coutinho <i data-lucide="badge-check" style="color: #0A66C2; width: 20px; vertical-align: sub;"></i></h3>
                
                <p>Analista de Suporte ERP | Infraestrutura • Redes • Python • Segurança da Informação</p>
                
                <div class="profile-banner-stats">
                    <span style="color: var(--text);"><i data-lucide="map-pin" style="width: 16px; vertical-align: middle; color: #0A66C2;"></i> Marília, SP</span>
                    <span style="color: var(--text);"><i data-lucide="users" style="width: 16px; vertical-align: middle; color: #0A66C2;"></i> +500 Conexões</span>
                </div>
                
                <a href="${linkedinUrl}" target="_blank" rel="noopener noreferrer" class="btn linkedin-btn-hover" style="background: transparent; border: 1px solid #0A66C2; color: #0A66C2; padding: 0.5rem 1.2rem; border-radius: 50px; font-size: 0.9rem; display: inline-flex; align-items: center; gap: 8px; text-decoration: none; transition: 0.35s;">
                    <i data-lucide="linkedin" style="width: 16px;"></i> Conectar no LinkedIn
                </a>
            </div>
        </div>
    `;

    const btn = container.querySelector('.linkedin-btn-hover');
    if (btn) {
        btn.addEventListener('mouseenter', () => {
            btn.style.background = '#0A66C2';
            btn.style.color = '#fff';
            btn.style.boxShadow = '0 0 15px rgba(10, 102, 194, 0.4)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.background = 'transparent';
            btn.style.color = '#0A66C2';
            btn.style.boxShadow = 'none';
        });
    }

    setTimeout(() => {
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }, 100);
}