import { chips, element, hasValue } from "./renderer.js";

function period(entry) {
    const label = element("p", "meta");
    const dates = entry.period.split(" – ");
    if (dates.length !== 2 || !hasValue(entry.start) || !hasValue(entry.end)) {
        label.textContent = entry.period;
        return label;
    }
    const start = element("time", "", dates[0]);
    start.dateTime = entry.start;
    const end = element("time", "", dates[1]);
    end.dateTime = entry.end;
    label.append(start, " – ", end);
    return label;
}

function companyHeading(entry) {
    const heading = element("div", "timeline-heading");
    const mark = element("span", "timeline-identity", entry.initials);
    mark.setAttribute("aria-hidden", "true");
    if (hasValue(entry.logo) && entry.logo.startsWith("assets/images/companies/")) {
        const logo = element("img");
        logo.src = entry.logo;
        logo.alt = "";
        logo.width = 100;
        logo.height = 100;
        logo.loading = "lazy";
        logo.decoding = "async";
        mark.replaceChildren(logo);
    }

    const details = element("div");
    const context = [entry.employment, entry.location, entry.workMode].filter(hasValue).join(" · ");
    details.append(element("h3", "", entry.role), element("p", "company", entry.company));
    if (context) details.append(element("p", "meta", context));
    if (mark.childNodes.length) heading.append(mark);
    heading.append(details);
    return heading;
}

export function renderTimeline(entries, areas) {
    const timeline = document.getElementById("timeline-container");
    const controls = document.getElementById("experience-filters");
    const status = document.getElementById("experience-status");
    const records = entries.filter(entry => hasValue(entry.role) && hasValue(entry.company) && hasValue(entry.period));
    if (!records.length) return;

    const items = records.map(entry => {
        const item = element("li", "timeline-entry");
        if (hasValue(entry.id)) {
            item.id = entry.id;
            item.tabIndex = -1;
        }
        const content = element("div");
        content.append(companyHeading(entry));

        const bullets = (entry.tasks ?? []).filter(hasValue).map(task => element("li", "", task));
        if (bullets.length) {
            const tasks = element("ul");
            tasks.append(...bullets);
            content.append(element("h4", "", "O que eu fazia"), tasks);
        }

        const technologies = chips(entry.environment ?? []);
        if (technologies.childElementCount) content.append(element("h4", "", "Ambiente técnico"), technologies);
        const competencies = chips(entry.competencies ?? []);
        if (competencies.childElementCount) {
            competencies.classList.add("competency-chips");
            content.append(element("h4", "", "Competências aplicadas"), competencies);
        }
        const time = element("div", "timeline-period");
        time.append(period(entry));
        if (hasValue(entry.duration)) time.append(element("p", "meta timeline-duration", entry.duration));
        item.append(time, content);
        return item;
    });
    timeline.replaceChildren(...items);

    function selectArea(area) {
        let count = 0;
        for (const [index, item] of items.entries()) {
            const match = !area || records[index].areas?.includes(area);
            item.hidden = !match;
            item.classList.toggle("is-match", Boolean(area && match));
            if (match) count++;
            for (const chip of item.querySelectorAll(".chip")) {
                const relevant = Boolean(area && JSON.parse(chip.dataset.areas).includes(area));
                chip.classList.toggle("is-match", relevant);
            }
        }

        for (const button of controls.querySelectorAll("button")) {
            button.setAttribute("aria-pressed", String(button.value === area));
        }
        status.hidden = false;
        if (!area) status.textContent = "Todas as experiências";
        else if (count === 0) status.textContent = "Nenhuma experiência com área confirmada em " + area + ".";
        else status.textContent = count + (count === 1 ? " experiência em " : " experiências em ") + area + ".";
    }

    const filters = ["", ...areas.filter(hasValue)].map(area => {
        const button = element("button", "button", area || "Todas");
        button.type = "button";
        button.value = area;
        button.setAttribute("aria-pressed", String(!area));
        button.setAttribute("aria-controls", "timeline-container");
        button.addEventListener("click", () => selectArea(area));
        return button;
    });
    controls.replaceChildren(...filters);
    controls.hidden = false;

    document.getElementById("skills-container").addEventListener("click", event => {
        const link = event.target.closest("a.stack-context");
        if (!link) return;
        const entry = document.getElementById(link.hash.slice(1));
        if (entry?.hidden && timeline.contains(entry)) selectArea("");
    });
}
