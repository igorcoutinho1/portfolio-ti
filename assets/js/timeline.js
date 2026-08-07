/**
 * timeline.js
 * Gerencia a renderização da linha do tempo de experiência com status dinâmico
 */

async function loadTimeline() {
    const container = document.getElementById("timeline-container");
    
    if (!container) {
        console.error("Erro: ID 'timeline-container' não encontrado no index.html.");
        return;
    }

    const timelineData = portfolio.timeline;

    if (!timelineData || timelineData.length === 0) return;

    container.style.display = "block";

    container.innerHTML = `
        <div class="timeline-container">
            ${timelineData.map(item => {
                // 1. Lógica de Verificação: É o trabalho atual?
                const isCurrent = item.period.toLowerCase().includes('presente') || item.period.toLowerCase().includes('atual');
                
                // 2. Define as cores com um Verde Neon super brilhante para o cargo atual
                const dotColor = isCurrent ? '#00FF00' : 'var(--primary)';
                const glowColor = isCurrent ? 'rgba(0, 255, 0, 0.8)' : 'rgba(0, 191, 255, 0.4)'; // Aumentei a opacidade do brilho verde para 0.8
                const dateColor = isCurrent ? '#00FF00' : 'var(--text-secondary)';

                return `
                <div class="timeline-item fade-in">
                    <!-- Bolinha dinâmica -->
                    <div class="timeline-dot" style="border-color: ${dotColor}; box-shadow: 0 0 12px ${glowColor}; background: var(--bg-color);"></div>
                    
                    <!-- Conteúdo do Card -->
                    <div class="timeline-content card" style="padding: 1.5rem; margin-left: 1.5rem;">
                        <h3 style="color: var(--primary); margin-bottom: 5px; font-size: 1.3rem;">
                            ${item.role}
                        </h3>
                        
                        <div style="font-size: 0.9rem; margin-bottom: 15px; font-weight: 500;">
                            <span style="color: var(--text-secondary);"><i data-lucide="building" style="width: 16px; vertical-align: middle;"></i> ${item.company}</span>
                            <span style="margin: 0 8px; color: var(--text-secondary);">|</span>
                            <!-- A data acompanha a cor -->
                            <span style="color: ${dateColor}; text-shadow: ${isCurrent ? '0 0 5px rgba(0, 255, 0, 0.3)' : 'none'};"><i data-lucide="calendar" style="width: 16px; vertical-align: middle;"></i> ${item.period}</span>
                        </div>
                        
                        <p style="line-height: 1.7; color: var(--text);">
                            ${item.description}
                        </p>
                    </div>
                </div>
                `;
            }).join("")}
        </div>
    `;

    setTimeout(() => {
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }, 100);
}