/* =====================================================
   DASHBOARD
===================================================== */

const dashboardData = [

{

title:"Projetos",

value:"12",

icon:"folder-git-2",

color:"blue"

},

{

title:"Certificados",

value:"11",

icon:"graduation-cap",

color:"green"

},

{

title:"Tecnologias",

value:"18",

icon:"cpu",

color:"cyan"

},

{

title:"Experiência",

value:"4+ anos",

icon:"briefcase",

color:"orange"

},

{

title:"GitHub",

value:"Público",

icon:"github",

color:"purple"

},

{

title:"Disponível",

value:"SIM",

icon:"shield-check",

color:"green"

}

];



function renderDashboard(){

const grid=document.getElementById("dashboard-grid");

if(!grid) return;

grid.innerHTML="";

dashboardData.forEach(card=>{

grid.innerHTML+=`

<div class="dashboard-card ${card.color}">

<div class="dashboard-top">

<i data-lucide="${card.icon}"></i>

</div>

<h3>${card.value}</h3>

<p>${card.title}</p>

</div>

`;

});

lucide.createIcons();

}

document.addEventListener("DOMContentLoaded",renderDashboard);