import { terminalCommands } from "./commands.js";
import { element } from "../renderer.js";

const shortcuts = ["whoami", "experience", "stack", "projects", "cases", "contact", "resume"];

export function initTerminal(portfolio) {
    const commands = terminalCommands(portfolio);
    const controls = document.getElementById("terminal-shortcuts");
    const form = document.getElementById("terminal-form");
    const input = document.getElementById("terminal-input");
    const output = document.getElementById("terminal-output");

    function execute(raw) {
        const command = raw.trim().toLowerCase();
        if (!command) return;

        input.value = "";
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

        output.append(entry);
        if (output.childElementCount > 10) output.firstElementChild.remove();
        output.scrollTop = output.scrollHeight;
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
    document.getElementById("terminal-interactive").hidden = false;
}
