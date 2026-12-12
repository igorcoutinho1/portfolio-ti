import { element, hasValue, icon } from "./renderer.js";

const levels = ["Básico", "Intermediário", "Avançado"];
const categoryIcons = new Map([
    ["Suporte ERP", "briefcase"],
    ["Banco de dados e SQL", "database"],
    ["Redes", "network"],
    ["Servidores e infraestrutura", "server"],
    ["Monitoramento", "brand"],
    ["Automação e programação", "terminal"],
    ["Segurança da informação", "shield"],
    ["Hardware e suporte", "chip"],
]);

function skillRow(skill, destinations) {
    const row = element("li", "stack-tool");
    const copy = element("div");
    copy.append(element("span", "stack-tool-name", skill.name));

    if (hasValue(skill.context)) {
        const target = destinations.get(skill.context);
        if (target && document.getElementById(target.id)) {
            const link = element("a", "stack-context", skill.context);
            link.href = "#" + target.id;
            if (target.privateCompany) link.classList.add("company-private");
            link.append(icon("arrow-right"));
            copy.append(link);
        } else {
            copy.append(element("p", "stack-context", skill.context));
        }
    }

    row.append(copy);
    if (levels.includes(skill.level)) {
        const label = element("span", "stack-level");
        label.append(element("span", "sr-only", "Nível: "), document.createTextNode(skill.level));
        row.append(label);
    }
    return row;
}

function stackCard(group, index, destinations) {
    const article = element("article", "stack-card");
    const header = element("header", "stack-card-header");
    const mark = element("span", "stack-card-icon");
    mark.append(icon(categoryIcons.get(group.category) ?? "chip"));
    const title = element("h3", "", group.category);
    title.id = "stack-area-" + index;
    header.append(mark, title);
    article.setAttribute("aria-labelledby", title.id);

    const list = element("ul", "stack-tools");
    list.setAttribute("role", "list");
    for (const skill of group.skills.filter(skill => hasValue(skill.name))) list.append(skillRow(skill, destinations));
    article.append(header, list);
    return article;
}

export function renderSkills(groups, experiences, projects) {
    const destinations = new Map([...experiences, ...projects]
        .filter(record => hasValue(record.id))
        .map(record => [record.company ?? record.title, record]));
    const confirmed = groups.filter(group => hasValue(group.category) && group.skills.some(skill => hasValue(skill.name)));
    if (confirmed.length) {
        document.getElementById("skills-container").replaceChildren(...confirmed.map((group, index) => stackCard(group, index, destinations)));
    }
}
