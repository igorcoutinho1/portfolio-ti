import { terminalCommands } from "./commands.js";

export function initTerminal(portfolio) {
  const panel = document.getElementById("terminal-panel");
  const output = document.getElementById("terminal-output");
  const input = document.getElementById("terminal-input");
  const form = document.getElementById("terminal-form");
  const commands = terminalCommands(portfolio);
  const history = [];
  let cursor = 0;

  form.addEventListener("submit", event => {
    event.preventDefault();
    const command = input.value.trim().toLowerCase();
    if (!command) return;

    history.push(command);
    if (history.length > 50) history.shift();
    cursor = history.length;
    input.value = "";
    if (command === "clear") {
      output.replaceChildren();
      return;
    }

    const handler = commands.get(command);
    const response = handler ? handler() : "Comando desconhecido. Digite help.";
    const entry = document.createElement("span");
    entry.textContent = "> " + command + "\n" + response + "\n\n";
    output.append(entry);
    if (output.childElementCount > 50) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
  });

  input.addEventListener("keydown", event => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const step = event.key === "ArrowUp" ? -1 : 1;
    cursor = Math.min(history.length, Math.max(0, cursor + step));
    input.value = history[cursor] ?? "";
  });

  panel.hidden = false;
}
