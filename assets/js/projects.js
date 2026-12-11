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

function createOption(project, image) {
    const option = element("button", "project-option");
    option.type = "button";
    option.id = project.id;
    option.setAttribute("role", "radio");
    option.setAttribute("aria-controls", "selected-project");
    if (image) {
        const photo = projectImage(image);
        photo.alt = "";
        photo.draggable = false;
        option.append(photo);
    }

    const caption = element("span", "project-option-caption");
    const mark = element("span", "project-option-mark");
    mark.append(icon(project.id === "webpulse" ? "brand" : "terminal"));
    caption.append(mark, element("span", "project-option-name", project.title));
    option.append(caption);
    return option;
}

function showProjectSummary(panel, dialog, project, images) {
    panel.setAttribute("aria-label", "Informações de " + project.title);
    const copy = element("div", "project-selection-copy");
    copy.append(element("p", "meta", project.type), element("p", "project-selection-description", project.description));
    if (hasValue(project.solution)) copy.append(element("p", "", project.solution));
    if (!hasValue(project.demo) && hasValue(project.demoStatus)) copy.append(element("p", "capture-pending", project.demoStatus));
    if (!images.length) copy.append(element("p", "capture-pending", "Print em breve"));

    const detail = element("button", "button", "Ver detalhes");
    detail.type = "button";
    detail.setAttribute("aria-haspopup", "dialog");
    detail.setAttribute("aria-label", "Ver detalhes — " + project.title);
    detail.addEventListener("click", () => openProject(dialog, project, images));

    const actions = projectLinks(project);
    actions.prepend(detail);
    panel.replaceChildren(copy, actions);
}

export function renderProjects(projects) {
    const featured = projects.filter(project => hasValue(project.title));
    if (!featured.length) return;

    const container = document.getElementById("projects-container");
    const dialog = document.getElementById("project-dialog");
    const options = element("div", "project-options");
    options.setAttribute("role", "radiogroup");
    options.setAttribute("aria-label", "Escolher projeto em destaque");
    const panel = element("section", "project-selection");
    panel.id = "selected-project";

    const entries = featured.map(project => {
        const images = (project.images ?? []).filter(image => hasValue(image.src) && image.src.startsWith("assets/images/") && hasValue(image.alt));
        return { project, images, option: createOption(project, images[0]) };
    });

    let selected = -1;
    function select(index) {
        if (selected === index) return;
        selected = index;
        for (const [position, { option }] of entries.entries()) {
            option.setAttribute("aria-checked", String(position === index));
            option.tabIndex = position === index ? 0 : -1;
        }
        const { project, images } = entries[index];
        showProjectSummary(panel, dialog, project, images);
    }

    for (const [index, { option }] of entries.entries()) {
        option.addEventListener("click", () => select(index));
        options.append(option);
    }

    options.addEventListener("keydown", event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const end = entries.length - 1;
        let next;
        switch (event.key) {
            case "ArrowRight":
            case "ArrowDown": next = selected === end ? 0 : selected + 1; break;
            case "ArrowLeft":
            case "ArrowUp": next = selected === 0 ? end : selected - 1; break;
            case "Home": next = 0; break;
            case "End": next = end; break;
            default: return;
        }
        event.preventDefault();
        select(next);
        entries[next].option.focus();
    });

    function hashIndex() {
        return entries.findIndex(({ project }) => "#" + project.id === window.location.hash);
    }
    container.className = "project-showcase";
    container.replaceChildren(options, panel);
    select(Math.max(0, hashIndex()));
    window.addEventListener("hashchange", () => {
        const index = hashIndex();
        if (index >= 0) select(index);
    });
}
