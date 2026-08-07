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
                <div class="card certificate-card fade-in">
                    ${cert.image ? `
                        <div class="certificate-image">
                            <img src="${cert.image}" alt="${cert.title}">
                        </div>
                    ` : ''}
                    
                    <div class="certificate-info">
                        <h3>${cert.title}</h3>
                        <p class="certificate-institution">${cert.institution}</p>
                        
                        ${cert.link ? `
                            <a href="${cert.link}" target="_blank" class="btn btn-small" style="background: var(--gradient-primary); color: #fff; border-radius: 50px; text-decoration: none; display: inline-block;">Ver Credencial</a>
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
}