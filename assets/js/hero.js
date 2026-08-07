/* =====================================================
   HERO
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    startTypeWriter();

    animateHeroCounters();

});



/* =====================================================
   TYPEWRITER
===================================================== */

const professions = [

    "Analista de Suporte ERP",

    "Especialista em Infraestrutura",

    "Analista de Redes",

    "Python Developer",

    "Network Monitoring",

    "Cyber Security",

    "Linux Administrator",

    "Cisco Networking",

    "Zabbix & Grafana"

];

let professionIndex = 0;
let characterIndex = 0;
let deleting = false;

function startTypeWriter() {

    const element = document.getElementById("typewriter");

    if (!element) return;

    function type() {

        const text = professions[professionIndex];

        if (!deleting) {

            element.textContent = text.substring(0, characterIndex++);

            if (characterIndex > text.length) {

                deleting = true;

                setTimeout(type, 1800);

                return;

            }

        } else {

            element.textContent = text.substring(0, characterIndex--);

            if (characterIndex < 0) {

                deleting = false;

                professionIndex++;

                if (professionIndex >= professions.length) {

                    professionIndex = 0;

                }

            }

        }

        setTimeout(type, deleting ? 35 : 70);

    }

    type();

}



/* =====================================================
   COUNTERS
===================================================== */

function animateHeroCounters() {

    const counters = document.querySelectorAll(".hero-number");

    counters.forEach(counter => {

        const target = Number(counter.dataset.target);

        let value = 0;

        const timer = setInterval(() => {

            value++;

            counter.textContent = value;

            if (value >= target) {

                clearInterval(timer);

            }

        }, 45);

    });

}