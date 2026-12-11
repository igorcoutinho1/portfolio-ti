import { hasValue } from "../renderer.js";

export function terminalCommands(portfolio) {
    const lines = records => records.filter(hasValue).join("\n");
    const about = () => portfolio.about;
    const experience = () => lines((portfolio.timeline ?? []).map(entry => [entry.role, entry.company, entry.period].filter(hasValue).join(" · ")));
    const stack = () => lines((portfolio.skills ?? []).map(group => {
        const names = group.skills.map(skill => skill.name).filter(hasValue);
        return names.length ? group.category + ": " + names.join(", ") : "";
    }));
    const projects = () => lines((portfolio.projects ?? []).map(project => project.title));
    const contact = () => hasValue(portfolio.contact?.email) ? "E-mail: " + portfolio.contact.email : "LinkedIn, GitHub e formulário na seção de contato.";
    const cases = () => {
        const titles = Array.from(document.querySelectorAll("#cases-container h3"), heading => heading.textContent);
        return titles.length ? lines(titles) : "Os casos de suporte ainda não foram publicados.";
    };
    const resume = () => portfolio.contact?.resumeAvailable ? "Currículo disponível em PDF." : "O currículo em PDF estará disponível em breve.";

    return new Map([
        ["whoami", { run: () => lines([portfolio.name, portfolio.role, portfolio.location]), destination: "#about", label: "Sobre mim" }],
        ["experience", { run: experience, destination: "#experience", label: "Ver experiência" }],
        ["stack", { run: stack, destination: "#skills", label: "Ver stack e ferramentas" }],
        ["projects", { run: projects, destination: "#projects", label: "Ver projetos" }],
        ["cases", { run: cases, destination: "#cases", label: "Ver casos" }],
        ["contact", { run: contact, destination: "#contact", label: "Ver canais de contato" }],
        ["resume", { run: resume, destination: "/assets/Curriculo_Igor_Coutinho.pdf", label: "Baixar currículo" }],
        ["about", { run: about, destination: "#about", label: "Sobre mim" }],
        ["skills", { run: stack, destination: "#skills", label: "Ver stack e ferramentas" }],
        ["ls", { run: projects, destination: "#projects", label: "Ver projetos" }],
        ["certificates", { run: () => "Os certificados estão listados na página.", destination: "#certificates", label: "Ver certificados" }],
        ["github", { run: () => "Perfil de Igor Coutinho no GitHub.", destination: document.getElementById("github").href, label: "Abrir GitHub" }],
        ["linkedin", { run: () => "Perfil de Igor Coutinho no LinkedIn.", destination: document.getElementById("linkedin").href, label: "Abrir LinkedIn" }],
        ["help", { run: () => "whoami · experience · stack · projects · cases · contact · resume\nabout · skills · ls · certificates · github · linkedin · clear" }]
    ]);
}
