import { terminalCommands } from "./commands.js";

export function initTerminal(portfolio) {
  const output = document.getElementById("terminal-output");
  const input = document.getElementById("terminal-input");
  const form = document.getElementById("terminal-form");
  const controls = document.querySelector(".terminal-controls");
  const commands = terminalCommands(portfolio);
  const history = [];
  let cursor = 0;

  function print(command) {
    if (command === "clear") {
      output.replaceChildren();
      return;
    }

    const handler = commands.get(command);
    const response = handler ? handler() : "Comando desconhecido. Digite help.";
    const entry = document.createElement("span");
    const prompt = document.createElement("span");
    prompt.className = "terminal-prompt";
    prompt.textContent = "igor@ih-noc:~$";
    entry.className = "terminal-entry";
    entry.append(prompt, " " + command + "\n" + response);
    output.append(entry);
    output.scrollTop = output.scrollHeight;
  }

  function execute(command) {
    if (!command) return;
    history.push(command);
    if (history.length > 50) history.shift();
    cursor = history.length;
    input.value = "";
    print(command);
    const entries = output.querySelectorAll(".terminal-entry");
    if (entries.length > 50) entries[0].remove();
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    execute(input.value.trim().toLowerCase());
  });

  controls.querySelectorAll("[data-command]").forEach(button => {
    button.addEventListener("click", () => execute(button.dataset.command));
  });

  input.addEventListener("keydown", event => {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    const step = event.key === "ArrowUp" ? -1 : 1;
    cursor = Math.min(history.length, Math.max(0, cursor + step));
    input.value = history[cursor] ?? "";
  });

  if (portfolio.projects.length) print("ls");
  controls.hidden = false;
}
