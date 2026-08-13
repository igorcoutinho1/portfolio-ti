/* =====================================================
   DASHBOARD (COM ANIMAÇÃO DE CONTADORES E REFRESH)
===================================================== */

// Estruturamos os dados para separar o número do texto (sufixo)
const dashboardData = [
    { title: "Projetos", value: 12, suffix: "", type: "number", icon: "folder-git-2", color: "blue" },
    { title: "Certificados", value: 11, suffix: "", type: "number", icon: "graduation-cap", color: "green" },
    { title: "Tecnologias", value: 18, suffix: "", type: "number", icon: "cpu", color: "cyan" },
    { title: "Experiência", value: 4, suffix: "+ anos", type: "number", icon: "briefcase", color: "orange" },
    { title: "GitHub", value: "Público", type: "string", icon: "github", color: "purple" },
    { title: "Disponível", value: "SIM", type: "string", icon: "shield-check", color: "green" }
];

// Função que faz o efeito de "rodar" os números
function animateCounter(element, start, end, duration, suffix) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        
        // Efeito ease-out (começa rápido e desacelera no final)
        const easeOutProgress = progress * (2 - progress);
        const currentVal = Math.floor(easeOutProgress * (end - start) + start);
        
        element.innerHTML = currentVal + suffix;
        
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            element.innerHTML = end + suffix; // Garante o valor exato no fim
        }
    };
    window.requestAnimationFrame(step);
}

function renderDashboard() {
    const grid = document.getElementById("dashboard-grid");
    if (!grid) return;

    // 1. Apaga suavemente
    grid.style.transition = "opacity 0.4s ease-in-out";
    grid.style.opacity = "0";

    setTimeout(() => {
        grid.innerHTML = "";

        // 2. Recria os cartões (os números começam zerados)
        dashboardData.forEach((card, index) => {
            const valId = `dash-val-${index}`;
            const initialValue = card.type === 'string' ? card.value : "0" + card.suffix;
            
            grid.innerHTML += `
                <div class="dashboard-card ${card.color}">
                    <div class="dashboard-top">
                        <i data-lucide="${card.icon}"></i>
                    </div>
                    <h3 id="${valId}">${initialValue}</h3>
                    <p>${card.title}</p>
                </div>
            `;
        });

        if (typeof lucide !== 'undefined') lucide.createIcons();
        
        // Acende a tela de novo
        grid.style.opacity = "1";

        // 3. Dispara a animação dos contadores
        setTimeout(() => {
            dashboardData.forEach((card, index) => {
                if (card.type === 'number') {
                    const el = document.getElementById(`dash-val-${index}`);
                    if (el) {
                        // Anima do 0 até o valor final em 1.5 segundos (1500ms)
                        animateCounter(el, 0, card.value, 1500, card.suffix); 
                    }
                }
            });
        }, 200); // Pequeno atraso para a animação começar só depois que a tela acender

    }, 400); 
}

// Inicializa no carregamento e configura o Loop de 30 segundos
document.addEventListener("DOMContentLoaded", () => {
    renderDashboard();

    setInterval(() => {
        renderDashboard();
    }, 30000); // 30 segundos
});