/**
 * contact.js
 * Renderiza o card de Contato e o Rodapé padronizados
 */

function initContact() {
    renderContactSection();
    renderFooter();
    setupCopyEmailButton();
}

function renderContactSection() {
    const container = document.getElementById('contact-container');
    if (!container) return;

    const email = "seu.email@exemplo.com"; 

    container.innerHTML = `
        <div class="card fade-in profile-banner-card" style="border-left: 4px solid var(--warning);">
            
            <div class="profile-banner-avatar" style="border: 2px solid var(--warning); display: flex; justify-content: center; align-items: center; background: rgba(255, 193, 7, 0.05); box-shadow: 0 0 15px rgba(255, 193, 7, 0.2);">
                <i data-lucide="mail" style="width: 40px; height: 40px; color: var(--warning);"></i>
            </div>
            
            <div class="profile-banner-info">
                <h3>Vamos Conversar?</h3>
                
                <p>Estou disponível para novas oportunidades, projetos de infraestrutura e automação. Sinta-se à vontade para entrar em contato.</p>
                
                <div class="profile-banner-stats">
                    <span style="color: var(--text);"><i data-lucide="mail" style="width: 16px; vertical-align: middle; color: var(--warning);"></i> <span id="user-email">${email}</span></span>
                </div>
                
                <button id="copy-email-btn" class="btn contact-btn-hover" style="background: transparent; border: 1px solid var(--warning); color: var(--warning); padding: 0.5rem 1.2rem; border-radius: 50px; font-size: 0.9rem; display: inline-flex; align-items: center; gap: 8px; transition: 0.35s; cursor: pointer;">
                    <i data-lucide="copy" style="width: 16px;" id="copy-icon"></i> <span id="copy-text">Copiar E-mail</span>
                </button>
            </div>
        </div>
    `;

    const btn = container.querySelector('.contact-btn-hover');
    if (btn) {
        btn.addEventListener('mouseenter', () => {
            if (btn.innerText.includes('Copiado')) return;
            btn.style.background = 'var(--warning)';
            btn.style.color = '#000';
            btn.style.boxShadow = '0 0 15px rgba(255, 193, 7, 0.4)';
        });
        btn.addEventListener('mouseleave', () => {
            if (btn.innerText.includes('Copiado')) return;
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

function setupCopyEmailButton() {
    const copyBtn = document.getElementById('copy-email-btn');
    const emailText = document.getElementById('user-email');
    const copyText = document.getElementById('copy-text');
    const copyIcon = document.getElementById('copy-icon');

    if (copyBtn && emailText) {
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(emailText.innerText);
                
                copyBtn.style.backgroundColor = "var(--success)";
                copyBtn.style.color = "var(--bg-color)";
                copyBtn.style.borderColor = "var(--success)";
                copyBtn.style.boxShadow = "0 0 15px rgba(0, 230, 118, 0.4)";
                copyText.innerText = "Copiado!";
                
                if (typeof lucide !== 'undefined') {
                    copyIcon.setAttribute('data-lucide', 'check');
                    lucide.createIcons();
                }

                setTimeout(() => {
                    copyText.innerText = "Copiar E-mail";
                    copyBtn.style.backgroundColor = "transparent";
                    copyBtn.style.color = "var(--warning)";
                    copyBtn.style.borderColor = "var(--warning)";
                    copyBtn.style.boxShadow = "none";
                    
                    if (typeof lucide !== 'undefined') {
                        copyIcon.setAttribute('data-lucide', 'copy');
                        lucide.createIcons();
                    }
                }, 2500);
            } catch (err) {
                console.error('Erro ao copiar o e-mail: ', err);
            }
        });
    }
}