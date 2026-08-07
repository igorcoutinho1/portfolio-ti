/**
 * contact.js
 * Gerencia a renderização da seção de contatos e do rodapé,
 * além da funcionalidade de copiar e-mail para a área de transferência.
 */

function initContact() {
    renderContactSection();
    renderFooter();
    setupCopyEmailButton();
}

function renderContactSection() {
    const container = document.querySelector('.contact-info');
    if (!container) return;

    const email = "seu.email@exemplo.com"; // Substitua pelo seu e-mail real
    const linkedin = "https://linkedin.com/in/seuperfil"; // Seu LinkedIn
    const github = "https://github.com/seugithub"; // Seu GitHub

    container.innerHTML = `
        <div class="contact-grid">
            <div class="card contact-card fade-in">
                <h3>E-mail</h3>
                <p id="user-email">${email}</p>
                <button id="copy-email-btn" class="btn secondary btn-small">Copiar E-mail</button>
            </div>
            
            <div class="card contact-card fade-in" style="animation-delay: 0.2s">
                <h3>LinkedIn</h3>
                <p>Conecte-se comigo</p>
                <a href="${linkedin}" target="_blank" class="btn btn-small">Acessar Perfil</a>
            </div>

            <div class="card contact-card fade-in" style="animation-delay: 0.4s">
                <h3>GitHub</h3>
                <p>Veja meus repositórios</p>
                <a href="${github}" target="_blank" class="btn btn-small">Acessar GitHub</a>
            </div>
        </div>
    `;
}

function renderFooter() {
    const footer = document.querySelector('footer');
    if (!footer) return;

    const currentYear = new Date().getFullYear();

    footer.innerHTML = `
        <div class="footer-content">
            <div class="footer-brand">
                <h3>IT_Portfolio</h3>
                <p>Infraestrutura, Redes e Automação.</p>
            </div>
            <div class="footer-links">
                <a href="#hero">Início</a>
                <a href="#projetos">Projetos</a>
                <a href="#habilidades">Habilidades</a>
            </div>
        </div>
        <div class="footer-bottom">
            <p>&copy; ${currentYear} - Desenvolvido com HTML, CSS e JS puros. Todos os direitos reservados.</p>
        </div>
    `;
}

function setupCopyEmailButton() {
    const copyBtn = document.getElementById('copy-email-btn');
    const emailText = document.getElementById('user-email');

    if (copyBtn && emailText) {
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(emailText.innerText);
                const originalText = copyBtn.innerText;
                copyBtn.innerText = "Copiado!";
                copyBtn.style.backgroundColor = "var(--green)";
                copyBtn.style.color = "var(--bg-color)";
                copyBtn.style.borderColor = "var(--green)";

                setTimeout(() => {
                    copyBtn.innerText = originalText;
                    copyBtn.style.backgroundColor = "transparent";
                    copyBtn.style.color = "var(--blue)";
                    copyBtn.style.borderColor = "var(--blue)";
                }, 2000);
            } catch (err) {
                console.error('Erro ao copiar o e-mail: ', err);
                copyBtn.innerText = "Erro ao copiar";
            }
        });
    }
}