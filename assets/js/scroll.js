/**
 * scroll.js
 * Gerencia a visibilidade dos elementos durante o scroll.
 */

function initScrollReveal() {
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Seleciona todas as seções que devem ter animação de entrada
    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
    });
}