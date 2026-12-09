export function terminalCommands(portfolio) {
  const section = (records, format) => records.length ? records.map(format).join("\n") : "Nenhuma informação publicada.";
  const openLink = id => {
    window.open(document.getElementById(id).href, "_blank", "noopener,noreferrer");
    return "Link aberto em outra aba.";
  };

  return new Map([
    ["help", () => "about · projects · skills · experience · certificates · education\ngithub · linkedin · contact · portfolio · whoami · date\npwd · ls · tree · neofetch · ping · tracert · clear"],
    ["about", () => portfolio.profile.about || document.querySelector("#about-content").textContent],
    ["projects", () => section(portfolio.projects, project => project.title + " — " + project.description)],
    ["skills", () => section(portfolio.skills, group => group.category + " — " + group.skills.map(skill => skill.name ?? skill).join(", "))],
    ["experience", () => section(portfolio.timeline, job => job.role + " — " + job.company + " · " + job.period)],
    ["certificates", () => section(portfolio.certificates, cert => cert.title + " — " + cert.institution)],
    ["education", () => section(portfolio.education, course => course.course + " — " + course.institution)],
    ["github", () => openLink("github")],
    ["linkedin", () => openLink("linkedin")],
    ["contact", () => document.querySelector("#contact .primary").href],
    ["portfolio", () => "IH NOC — portfólio de TI de Igor Coutinho.\nHTML, CSS e JavaScript."],
    ["whoami", () => portfolio.profile.name || "Igor Coutinho"],
    ["date", () => new Date().toLocaleString("pt-BR")],
    ["pwd", () => "/portfolio"],
    ["ls", () => section(portfolio.projects, project => project.title)],
    ["tree", () => "/portfolio\n  projetos\n  certificados\n  contato"],
    ["neofetch", () => "IH NOC\nInterface: navegador\nShell: terminal do portfólio"],
    ["ping", () => "Exemplo de diagnóstico (simulação)\nResposta de 192.0.2.1 · 18 ms"],
    ["tracert", () => "Exemplo de rota (simulação)\n1   192.0.2.1\n2   198.51.100.1\n3   203.0.113.1"]
  ]);
}
