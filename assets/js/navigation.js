/* =====================================================
   IH NOC - Navigation
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    createSidebar();

    initSidebar();

    startClock();

    updateConnectionStatus();

    detectBrowser();

    detectOS();

    activateMenu();

    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);

});


/* =====================================================
   MENU
===================================================== */
const menuItems = [
    { title:"Dashboard", icon:"layout-dashboard", target:"dashboard" },
    { title:"Sobre", icon:"user", target:"about" },
    { title:"Skills", icon:"cpu", target:"skills" },
    { title:"Experiência", icon:"briefcase", target:"experience" },
    { title:"Projetos", icon:"folder-git-2", target:"projects" },
    { title:"Certificados", icon:"graduation-cap", target:"certificates" },
    { title:"Formação", icon:"book-open", target:"education" },
    { title:"GitHub", icon:"github", target:"github" },       /* Agora rola para a seção GitHub */
    { title:"LinkedIn", icon:"linkedin", target:"linkedin" }, /* Agora rola para a seção LinkedIn */
    { title:"Contato", icon:"mail", target:"contact" }
];


/* =====================================================
   CREATE MENU
===================================================== */

function createSidebar(){

    const nav=document.getElementById("sidebar-menu");

    if(!nav) return;

    nav.innerHTML="";

    menuItems.forEach(item=>{

        const a=document.createElement("a");

        a.className="sidebar-item";

        if(item.link){

            a.href=item.link;
            a.target="_blank";
            a.rel="noopener noreferrer";

        }else{

            a.href="#"+item.target;
            a.dataset.target=item.target;

        }

        a.innerHTML=`

            <i data-lucide="${item.icon}"></i>

            <span>${item.title}</span>

        `;

        nav.appendChild(a);

    });

    lucide.createIcons();

}


/* =====================================================
   COLLAPSE
===================================================== */

function initSidebar(){

    const sidebar=document.getElementById("sidebar");

    const main=document.querySelector(".main-content");

    const button=document.getElementById("sidebar-toggle");

    const saved=localStorage.getItem("sidebar");

    if(saved==="collapsed"){

        sidebar.classList.add("collapsed");

        main.classList.add("expanded");

    }

    button.addEventListener("click",()=>{

        sidebar.classList.toggle("collapsed");

        main.classList.toggle("expanded");

        if(sidebar.classList.contains("collapsed")){

            localStorage.setItem("sidebar","collapsed");

        }else{

            localStorage.setItem("sidebar","expanded");

        }

    });

}


/* =====================================================
   ACTIVE MENU
===================================================== */

function activateMenu(){

    const sections=document.querySelectorAll("main section");

    const links=document.querySelectorAll(".sidebar-item");

    window.addEventListener("scroll",()=>{

        let current="";

        sections.forEach(section=>{

            const top=section.offsetTop-120;

            const height=section.offsetHeight;

            if(window.scrollY>=top && window.scrollY<top+height){

                current=section.id;

            }

        });

        links.forEach(link=>{

            link.classList.remove("active");

            if(link.dataset.target===current){

                link.classList.add("active");

            }

        });

    });

}


/* =====================================================
   CLOCK
===================================================== */

function startClock(){

    const clock=document.getElementById("clock");

    if(!clock) return;

    setInterval(()=>{

        const now=new Date();

        clock.textContent=now.toLocaleTimeString("pt-BR");

    },1000);

}


/* =====================================================
   STATUS
===================================================== */

function updateConnectionStatus(){

    const status=document.getElementById("system-status");

    if(!status) return;

    if(navigator.onLine){

        status.textContent="Online";

        status.style.color="#00E676";

    }else{

        status.textContent="Offline";

        status.style.color="#EF5350";

    }

}


/* =====================================================
   BROWSER
===================================================== */

function detectBrowser(){

    const browser=document.getElementById("browser");

    if(!browser) return;

    const ua=navigator.userAgent;

    let name="Navegador";

    if(ua.includes("Edg")){

        name="Microsoft Edge";

    }

    else if(ua.includes("Chrome")){

        name="Google Chrome";

    }

    else if(ua.includes("Firefox")){

        name="Mozilla Firefox";

    }

    else if(ua.includes("Safari")){

        name="Safari";

    }

    browser.textContent=name;

}


/* =====================================================
   OPERATING SYSTEM
===================================================== */

function detectOS(){

    const cards=document.querySelector(".sidebar-info");

    if(!cards) return;

    const div=document.createElement("div");

    div.className="info-card";

    let os="Sistema";

    const ua=navigator.userAgent;

    if(ua.includes("Windows")) os="Windows";

    else if(ua.includes("Linux")) os="Linux";

    else if(ua.includes("Mac")) os="macOS";

    div.innerHTML=`

        <i data-lucide="monitor-smartphone"></i>

        <div>

            <small>Sistema</small>

            <span>${os}</span>

        </div>

    `;

    cards.appendChild(div);

    lucide.createIcons();

}

const sidebar=document.querySelector(".sidebar");

const menu=document.getElementById("menu-toggle");

menu.addEventListener("click",()=>{

    sidebar.classList.toggle("active");

});