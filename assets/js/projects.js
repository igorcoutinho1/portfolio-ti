import { chips, element, hasValue, icon } from "./renderer.js";

function projectLinks(project) {
    const actions = element("div", "button-group");
    const links = [
        [project.github, "Ver código", "external"],
        [project.demo, "Ver demo", "external"],
        [project.release, "Baixar para Windows", "download"]
    ];

    for (const [url, label, symbol] of links) {
        if (!hasValue(url) || !url.startsWith("https://")) continue;

        const link = element("a", "text-link", label);
        link.href = url;
        link.setAttribute("aria-label", label + " — " + project.title);
        link.append(icon(symbol));
        actions.append(link);
    }
    return actions;
}

function projectImage(image) {
    const img = element("img");
    img.src = image.src;
    img.alt = image.alt;
    img.width = image.width;
    img.height = image.height;
    img.loading = "lazy";
    img.decoding = "async";
    return img;
}

function openProject(dialog, project, images) {
    document.getElementById("project-dialog-title").textContent = project.title;
    const body = document.getElementById("project-dialog-body");
    const content = element("dl", "detail-list");
    const fields = [
        ["Problema", project.problem],
        ["O que construí", project.solution],
        ["Resultado", project.result]
    ];
    for (const [label, value] of fields) {
        if (hasValue(value)) content.append(element("dt", "", label), element("dd", "", value));
    }
    const technologies = chips(project.technologies ?? []);
    if (technologies.childElementCount) {
        const value = element("dd");
        value.append(technologies);
        content.append(element("dt", "", "Stack"), value);
    }

    const gallery = element("div", "project-gallery");
    for (const image of images) {
        const figure = element("figure");
        const link = element("a");
        link.href = image.src;
        link.setAttribute("aria-label", "Ampliar imagem: " + image.alt);
        link.append(projectImage(image));
        figure.append(link, element("figcaption", "meta", image.label));
        gallery.append(figure);
    }

    body.replaceChildren(element("p", "", project.description), content, projectLinks(project), gallery);
    if (hasValue(project.demoStatus) && !hasValue(project.demo)) {
        body.append(element("p", "meta", project.demoStatus));
    }
    if (project.imagePending || !images.length) body.append(element("p", "capture-pending", "Print em breve"));
    dialog.showModal();
    dialog.scrollTop = 0;
}

export function renderProjects(projects) {
    const container = document.getElementById("projects-container");
    const dialog = document.getElementById("project-dialog");
    const articles = projects.filter(project => hasValue(project.title)).map(project => {
        const article = element("article", "project-card");
        article.id = project.id;
        const preview = element("div", "project-preview");
        const images = (project.images ?? []).filter(image => hasValue(image.src) && image.src.startsWith("assets/images/") && hasValue(image.alt));
        if (images.length) {
            preview.append(projectImage(images[0]), element("span", "image-label", images[0].label));
        } else {
            preview.append(element("p", "capture-pending", "Print em breve"));
        }

        const copy = element("div", "project-copy");
        const detail = element("button", "button", "Ver detalhes");
        detail.type = "button";
        detail.setAttribute("aria-haspopup", "dialog");
        detail.setAttribute("aria-label", "Ver detalhes — " + project.title);
        detail.addEventListener("click", () => openProject(dialog, project, images));

        const actions = projectLinks(project);
        actions.prepend(detail);
        copy.append(
            element("p", "meta", project.type),
            element("h3", "", project.title),
            element("p", "", project.description)
        );
        if (!hasValue(project.demo) && hasValue(project.demoStatus)) copy.append(element("p", "capture-pending", project.demoStatus));
        if (images.length && project.imagePending) copy.append(element("p", "capture-pending", "Print em breve"));
        copy.append(actions);
        article.append(preview, copy);
        return article;
    });

    if (articles.length) container.replaceChildren(...articles);
}
