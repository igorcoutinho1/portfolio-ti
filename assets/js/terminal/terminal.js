import { terminalCommands } from "./commands.js";
import { element } from "../renderer.js";

const shortcuts = ["whoami", "experience", "stack", "projects", "cases", "contact", "resume"];
const introduction = ["whoami", "experience", "stack", "projects", "contact"];

export function initTerminal(portfolio) {
    const commands = terminalCommands(portfolio);
    const controls = document.getElementById("terminal-shortcuts");
    const form = document.getElementById("terminal-form");
    const input = document.getElementById("terminal-input");
    const output = document.getElementById("terminal-output");
    const interactive = document.getElementById("terminal-interactive");
    const terminal = interactive.closest("details");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    let introductionIndex = 0;
    let timer;

    function stopIntroduction() {
        introductionIndex = introduction.length;
        window.clearTimeout(timer);
    }

    function execute(raw, automatic = false) {
        const command = raw.trim().toLowerCase();
        if (!command) return;

        if (!automatic) {
            stopIntroduction();
            output.setAttribute("aria-live", "polite");
            input.value = "";
        }

        if (command === "clear") {
            output.replaceChildren();
            return;
        }

        const action = commands.get(command);
        const entry = element("div");
        entry.append(
            element("p", "terminal-command", "igor@ih-noc:~$ " + command),
            element("p", "", action ? action.run() || "Informação ainda não publicada." : "Comando desconhecido. Digite help para ver os comandos.")
        );

        const destination = action?.destination;
        const showLink = destination
            && (destination !== "#cases" || !document.getElementById("cases").hidden)
            && (command !== "resume" || portfolio.contact?.resumeAvailable);
        if (showLink) {
            const link = element("a", "text-link", action.label);
            link.href = destination;
            if (command === "resume") link.download = "";
            entry.append(link);
        }

        const atEnd = output.scrollHeight - output.scrollTop - output.clientHeight < 8;
        output.append(entry);
        if (output.childElementCount > 10) output.firstElementChild.remove();
        if (!automatic || (!reducedMotion.matches && atEnd)) output.scrollTop = output.scrollHeight;
    }

    function canPlayIntroduction() {
        return inView && !document.hidden && terminal.open && introductionIndex < introduction.length;
    }

    function scheduleIntroduction() {
        window.clearTimeout(timer);
        if (!canPlayIntroduction()) return;

        if (reducedMotion.matches) {
            for (const command of introduction.slice(introductionIndex)) execute(command, true);
            stopIntroduction();
            return;
        }

        timer = window.setTimeout(() => {
            if (!canPlayIntroduction()) return;
            execute(introduction[introductionIndex], true);
            introductionIndex++;
            scheduleIntroduction();
        }, introductionIndex ? 2600 : 0);
    }

    for (const command of shortcuts) {
        const button = element("button", "button", command);
        button.type = "button";
        button.addEventListener("click", () => execute(command));
        controls.append(button);
    }

    form.addEventListener("submit", event => {
        event.preventDefault();
        execute(input.value);
    });
    const observer = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        scheduleIntroduction();
    }, { threshold: 0.15 });
    interactive.addEventListener("focusin", stopIntroduction);
    terminal.addEventListener("toggle", scheduleIntroduction);
    document.addEventListener("visibilitychange", scheduleIntroduction);
    reducedMotion.addEventListener("change", scheduleIntroduction);
    interactive.hidden = false;
    observer.observe(output);
}
