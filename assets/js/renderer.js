/* =====================================================
   IH NOC Renderer
===================================================== */

const Renderer = {

    createCard(data) {

        return `

        <div class="card reveal">

            ${data.icon
                ? `<i data-lucide="${data.icon}"></i>`
                : ""
            }

            <h3>${data.title}</h3>

            <p>${data.description}</p>

        </div>

        `;

    },



    render(containerId, items) {

        const container = document.getElementById(containerId);

        if (!container) return;

        container.innerHTML = "";

        items.forEach(item => {

            container.innerHTML += this.createCard(item);

        });

        lucide.createIcons();

    }

};