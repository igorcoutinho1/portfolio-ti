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

export function renderTimeline(entries, areas) {
    const timeline = document.getElementById("timeline-container");
    const controls = document.getElementById("experience-filters");
    const status = document.getElementById("experience-status");
    const records = entries.filter(entry => hasValue(entry.role) && hasValue(entry.company) && hasValue(entry.period));
    if (!records.length) return;

    const items = records.map(entry => {
        const item = element("li", "timeline-entry");
        const content = element("div");
        content.append(element("h3", "", entry.role), element("p", "company", entry.company));

        const bullets = (entry.tasks ?? []).filter(hasValue).map(task => element("li", "", task));
        if (bullets.length) {
            const tasks = element("ul");
            tasks.append(...bullets);
            content.append(element("h4", "", "O que eu fazia"), tasks);
        }

        const technologies = chips(entry.environment ?? []);
        if (technologies.childElementCount) content.append(element("h4", "", "Ambiente técnico"), technologies);
        item.append(period(entry), content);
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
}
