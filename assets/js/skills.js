/**
 * skills.js
 * Gerencia a renderização das habilidades com barras de progresso animadas
 */

async function loadSkills() {
    const container = document.getElementById("skills-container"); 
    
    if (!container) {
        console.error("Erro: ID 'skills-container' não encontrado no index.html.");
        return;
    }

    const skillsData = portfolio.skills;

    if (!skillsData || skillsData.length === 0) return;

    // Atualizado com os nomes corretos das variáveis do seu CSS (--primary e --success)
    container.innerHTML = skillsData.map(categoryData => `
        <div class="skills-category" style="margin-bottom: 2.5rem;">
            <h3 style="color: var(--primary); margin-bottom: 1.5rem; display: flex; align-items: center; gap: 10px;">
                <i data-lucide="terminal"></i>
                ${categoryData.category}
            </h3>
            
            <div class="skills-list" style="display: flex; flex-direction: column; gap: 1.2rem;">
                ${categoryData.skills.map(skill => `
                    <div class="skill-item">
                        <div class="skill-info" style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span class="skill-name" style="font-weight: bold;">${skill.name}</span>
                            <span class="skill-percentage" style="color: var(--success);">${skill.level}%</span>
                        </div>
                        <div class="progress-bar-bg" style="background: #2a2a2a; border-radius: 4px; height: 10px; width: 100%; overflow: hidden;">
                            <div class="progress-bar-fill" data-level="${skill.level}" style="background: var(--success); height: 100%; width: 0%; transition: width 1.5s ease-in-out;"></div>
                        </div>
                    </div>
                `).join("")}
            </div>
        </div>
    `).join("");

    setTimeout(() => {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }, 100);

    animateProgressBars();
}

function animateProgressBars() {
    const progressBars = document.querySelectorAll('.progress-bar-fill');
    
    setTimeout(() => {
        progressBars.forEach(bar => {
            const level = bar.getAttribute('data-level');
            bar.style.width = level + '%';
        });
    }, 300);
}