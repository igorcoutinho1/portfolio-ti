class Terminal{

    constructor(){

    this.output = document.getElementById("terminal-output");

    this.body = document.getElementById("terminal-content");

    this.input = document.getElementById("terminal-input");

    this.inputLine = document.getElementById("terminal-input-line");

    this.mode = "demo";

    this.demoInterval = null;

    this.demoIndex = 0;

    this.maxLines = 150;

    this.idleTimer = null;

    this.history = [];

    this.historyIndex = -1;

}

    
    start(){

        this.write("Initializing IH-NOC Terminal...");

        this.write("Loading modules...");

        this.write("Loading Python...");

        this.write("Loading Network Tools...");

        this.write("");

        this.write("System Ready.");

        this.write("");

        this.enableDemo();

        this.events();

    }

    events() {
    // Entrar no modo interativo
    this.body.addEventListener("dblclick", () => {
        this.enableInteractive();
    });

    // Clique simples para focar (caso já esteja interativo)
    this.inputLine.addEventListener("click", () => {
        if(this.mode === "interactive") {
            this.input.focus();
        }
    });
    

        // 2. Controla a digitação e impede que o modo demo interrompa o usuário
        this.input.addEventListener("keydown", (e) => {
            
            // Toda vez que o usuário digitar uma tecla, o cronômetro de inatividade é resetado
            if (this.mode === "interactive") {
                this.resetIdle();
            }

            // Executa o comando ao pressionar Enter
            if (e.key === "Enter") {
                this.execute();
            }
        });
    }

    enableInteractive() {
    if (this.mode === "interactive") return;
    
    // Para a demo
    if (this.demoInterval) {
        clearInterval(this.demoInterval);
        this.demoInterval = null;
    }
    
    this.mode = "interactive";
    this.input.disabled = false;
    this.input.style.display = "block";
    this.input.focus();
    
    // Limpa a tela para começar a interação do zero
    this.output.innerHTML = ""; 
    this.write("--- Modo Interativo Habilitado ---", "success");
}

execute(){

    const command = this.input.value.trim().toLowerCase();

    if(command==="") return;

    this.history.push(command);

    this.historyIndex=this.history.length;

    // Mostra o comando digitado
    this.write(
        "igor@IH-NOC:~$ " + command,
        "command"
    );

    this.input.value="";

    // Verifica se o comando existe
    if(terminalCommands[command]){

        const response = terminalCommands[command]();

        if(response==="__CLEAR__"){

    this.output.innerHTML="";

    this.resetIdle();

    return;

}

        // Caso seja um array de linhas
        if(Array.isArray(response)){

            response.forEach(line=>{

                this.write(line);

            });

        }

    }else{

        this.write(
            "Command not found: " + command,
            "output-warning"
        );

        this.write(
            "Digite 'help' para listar os comandos."
        );

    }

    this.resetIdle();

}

resetIdle(){

    clearTimeout(this.idleTimer);

    this.idleTimer=setTimeout(()=>{

        this.enableDemo();

    },15000);

}

    write(text, css = "") {
    const div = document.createElement("div");
    
    // Define a classe base e a personalizada
    div.className = "output-line";
    if (css) div.classList.add(css);
    
    // Insere o texto
    div.textContent = text;
    
    // Garante que o elemento seja anexado e visível
    if (this.output) {
        this.output.appendChild(div);
        console.log("Terminal: Escreveu na tela ->", text); // Debug no console
    } else {
        console.error("Terminal: Erro! Div de saída não encontrada.");
    }

    // Mantém o limite de linhas e faz o scroll
    this.clean();
    this.scroll();
}

    scroll(){

    this.output.scrollTop = this.output.scrollHeight;

}

    clean(){

        while(this.output.children.length>this.maxLines){

            this.output.removeChild(this.output.firstChild);

        }

    }

    enableDemo(){

    this.mode="demo";

    this.input.blur();

    this.input.disabled=true;

    this.startDemo();

}
startDemo(){

    if(this.demoInterval){

        clearInterval(this.demoInterval);

    }

    this.runDemo();

    this.demoInterval=setInterval(()=>{

        if(this.mode==="demo"){

            this.runDemo();

        }

    },7000);

}
runDemo(){

    const item=demoSequence[this.demoIndex];

    this.write("");

    this.write("igor@IH-NOC:~$ "+item.command,"command");

    item.output.forEach(line=>{

        this.write(line);

    });

    this.demoIndex++;

    if(this.demoIndex>=demoSequence.length){

        this.demoIndex=0;

    }

}



}

const terminal=new Terminal();

document.addEventListener("DOMContentLoaded",()=>{

    terminal.start();

});