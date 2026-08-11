/**
 * certificates.js
 * Gerencia a renderização da seção de certificados
 */

async function loadCertificates() {
    const container = document.getElementById("certificates-container");
    
    if (!container) {
        console.error("Erro: ID 'certificates-container' não encontrado no index.html.");
        return;
    }

    const certificatesData = portfolio.certificates;

    if (!certificatesData || certificatesData.length === 0) return;

    container.innerHTML = `
        <div class="certificates-grid">
            ${certificatesData.map(cert => `
                <div class="card cert-mini-card fade-in">
                    <!-- PARTE SEMPRE VISÍVEL -->
                    <div class="cert-header">
                        <i data-lucide="award" class="cert-icon"></i>
                        <div class="cert-title-group">
                            <h3>${cert.title}</h3>
                            <p>${cert.institution}</p>
                        </div>
                    </div>
                    
                    <!-- PARTE QUE EXPANDE NO HOVER OU CLIQUE -->
                    <div class="cert-expanded-content">
                        ${cert.image ? `
                            <img src="${cert.image}" alt="${cert.title}" class="cert-full-image">
                        ` : ''}
                        
                        <p class="cert-desc">${cert.description || ''}</p>
                        
                        ${cert.link ? `
                            <a href="${cert.link}" target="_blank" class="btn btn-small cert-btn">Ver Credencial</a>
                        ` : ''}
                    </div>
                </div>
            `).join("")}
        </div>
    `;

    setTimeout(() => {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }, 100);

    // ==========================================
    // NOVA LÓGICA: CLIQUE PARA MANTER EXPANDIDO
    // ==========================================
    setTimeout(() => {
        const cards = container.querySelectorAll('.cert-mini-card');
        
        cards.forEach(card => {
            card.addEventListener('click', function(e) {
                // Evita que clicar no botão "Ver Credencial" feche/abra o card
                if (e.target.tagName.toLowerCase() === 'a') return;
                
                // Liga/Desliga a classe de travamento
                this.classList.toggle('is-expanded');
            });
        });
    }, 200);
}