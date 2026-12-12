export function hasValue(value) {
    return typeof value === "string" && Boolean(value.trim()) && !/\[(?:PREENCHER|CONFIRMAR)\b/i.test(value);
}

export function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (hasValue(text)) node.textContent = text;
    return node;
}

export function icon(name) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    const use = document.createElementNS(namespace, "use");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#icon-" + name);
    svg.append(use);
    return svg;
}

export function chips(technologies) {
    const list = element("ul", "chips");
    list.setAttribute("role", "list");
    for (const technology of technologies) {
        const { name, areas = [] } = typeof technology === "string" ? { name: technology } : technology;
        if (!hasValue(name)) continue;

        const chip = element("li", "chip");
        chip.dataset.areas = JSON.stringify(areas.filter(hasValue));
        chip.append(icon("chip"), document.createTextNode(name));
        list.append(chip);
    }
    return list;
}
