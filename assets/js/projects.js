import { element, externalLink } from "./renderer.js";

export function renderProjects(projects) {
  if (!projects.length) return;
  const items = projects.map(project => {
    const article = element("article", "", { className: "project", id: project.id });
    if (project.image) {
      article.append(element("img", "", {
        src: project.image,
        alt: project.alt || "",
        loading: "lazy",
        decoding: "async"
      }));
    }

    article.append(element("h3", project.title), element("p", project.description));
    if (project.technologies?.length) {
      article.append(element("p", project.technologies.join(" · "), { className: "meta" }));
    }

    const links = element("div", "", { className: "project-links" });
    if (project.demo) links.append(externalLink("Abrir " + project.title, project.demo));
    if (project.github) links.append(externalLink("Ver código de " + project.title, project.github));
    if (project.release) links.append(externalLink("Baixar para Windows", project.release));
    if (!links.childElementCount && project.image) links.append(externalLink("Ampliar captura de " + project.title, project.image));
    if (links.childElementCount) article.append(links);
    return article;
  });
  document.querySelector("#projects-container").replaceChildren(...items);

  const feature = document.querySelector("#project-feature-link");
  if (document.getElementById("network-diagnostic-suite")) feature.href = "#network-diagnostic-suite";
}
