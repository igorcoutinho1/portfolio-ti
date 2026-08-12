/**
 * contact.js
 * Renderiza o card de Contato e o Rodapé
 */

function initContact() {
    renderContactSection();
    renderFooter();
}

function renderContactSection() {
    const container = document.getElementById('contact-container');
    if (!container) return;

    const formLink = "https://forms.gle/mLfRjuWBRCeJx5qn8";

    container.innerHTML = `
        <div class="card fade-in profile-banner-card" style="border-left: 4px solid var(--warning);">
            
            <div class="profile-banner-avatar" style="border: 2px solid var(--warning); display: flex; justify-content: center; align-items: center; background: rgba(255, 193, 7, 0.05); box-shadow: 0 0 15px rgba(255, 193, 7, 0.2);">
                <i data-lucide="mail" style="width: 40px; height: 40px; color: var(--warning);"></i>
            </div>
            
            <div class="profile-banner-info">
                <h3>Vamos Conversar?</h3>
                
                <p style="margin-bottom: 20px;">Estou disponível para novas oportunidades, projetos de infraestrutura e automação. Sinta-se à vontade para entrar em contato.</p>
                
                <!-- O texto do email foi removido. Apenas o botão abaixo -->
                <a href="${formLink}" target="_blank" rel="noopener noreferrer" class="btn contact-btn-hover" style="position: relative; z-index: 10; background: transparent; border: 1px solid var(--warning); color: var(--warning);">
                    <i data-lucide="send"></i> Entre em contato
                </a>
            </div>
        </div>
    `;

    const btn = container.querySelector('.contact-btn-hover');
    if (btn) {
        btn.addEventListener('mouseenter', () => {
            btn.style.background = 'var(--warning)';
            btn.style.color = '#000';
            btn.style.boxShadow = '0 0 15px rgba(255, 193, 7, 0.4)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.background = 'transparent';
            btn.style.color = 'var(--warning)';
            btn.style.boxShadow = 'none';
        });
    }

    setTimeout(() => {
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }, 100);
}

function renderFooter() {
    const footer = document.querySelector('footer');
    if (!footer) return;

    const currentYear = new Date().getFullYear();

    footer.innerHTML = `
        <div class="footer-content">
            <div class="footer-brand">
                <h3>IH NOC</h3>
                <p>Infraestrutura, Redes e Automação.</p>
            </div>
            <div class="footer-links">
                <a href="#hero">Início</a>
                <a href="#projects">Projetos</a>
                <a href="#skills">Habilidades</a>
            </div>
        </div>
        <div class="footer-bottom">
            <p>&copy; ${currentYear} - Desenvolvido com HTML, CSS e JS puros.</p>
        </div>
    `;
}