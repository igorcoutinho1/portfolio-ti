import { element, hasValue } from "./renderer.js";

const levels = ["Básico", "Intermediário", "Avançado"];

function stackCard(group, index) {
    const skills = group.skills.filter(skill => hasValue(skill.name));
    const hasContext = skills.some(skill => hasValue(skill.context));
    const hasLevel = skills.some(skill => levels.includes(skill.level));

    const article = element("article", "stack-card");
    const title = element("h3", "", group.category);
    title.id = "stack-area-" + index;
    const table = element("table", "stack-table");
    table.setAttribute("aria-labelledby", title.id);
    const head = table.createTHead().insertRow();
    const columns = ["Tecnologia"];
    if (hasContext) columns.push("Onde usei");
    if (hasLevel) columns.push("Nível");
    for (const column of columns) {
        const header = element("th", "meta", column);
        header.scope = "col";
        head.append(header);
    }
    const body = table.createTBody();
    for (const skill of skills) {
        const row = body.insertRow();
        const name = element("th", "", skill.name);
        name.scope = "row";
        row.append(name);
        if (hasContext) row.append(element("td", "", skill.context));
        if (hasLevel) row.append(element("td", "", levels.includes(skill.level) ? skill.level : ""));
    }

    article.append(title, table);
    return article;
}

export function renderSkills(groups) {
    const confirmed = groups.filter(group => hasValue(group.category) && group.skills.some(skill => hasValue(skill.name)));
    if (confirmed.length) document.getElementById("skills-container").replaceChildren(...confirmed.map(stackCard));
}
