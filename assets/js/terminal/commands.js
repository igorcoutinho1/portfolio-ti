/* ==========================================================
   COMMANDS
========================================================== */

const terminalCommands = {



    


    help() {

        return [
            "",
            "=== IH-NOC Terminal ===",
            "",
            "help          Lista todos os comandos",
            "about         Sobre mim",
            "projects      Meus projetos",
            "skills        Habilidades",
            "experience    Experiência profissional",
            "certificates  Certificados",
            "education     Formação",
            "github        Abrir GitHub",
            "linkedin      Abrir LinkedIn",
            "contact       Informações de contato",
            "portfolio     Sobre este site",
            "clear         Limpar terminal",
            "date          Data atual",
            "whoami        Quem sou",
            "pwd           Diretório atual",
            "ls            Listar projetos",
            "tree          Estrutura do portfólio",
            "neofetch      Informações do sistema",
            "ping          Simulação de Ping",
            "tracert       Simulação de Traceroute",
            ""
        ];

    },

    clear(){

        return ["__CLEAR__"];

    },
    

    about(){

        return [

            "Igor Herculano",
            "",
            "Analista de Suporte ERP",
            "Especialista em Infraestrutura",
            "Automação com Python",
            "Redes",
            "Monitoramento",
            "Segurança da Informação"

        ];

    },

    github(){

        window.open(
            "https://github.com/igorcoutinho1",
            "_blank"
        );

        return [

            "Abrindo GitHub..."

        ];

    },

    linkedin(){

        window.open(
            "https://linkedin.com/in/igorhcoutinho",
            "_blank"
        );

        return [

            "Abrindo LinkedIn..."

        ];

    },

    contact(){

        return [

            "Email:",
            "igorhcoutinho@gmail.com",
            "",
            "GitHub:",
            "github.com/igorcoutinho1",
            "",
            "LinkedIn:",
            "linkedin.com/in/igorhcoutinho"

        ];

    },

    projects(){

        return [

            "Projetos disponíveis:",
            "",
            "- WebPulse",
            "- Network Toolkit",
            "- Windows Optimizer",
            "- Inventory System",
            "- Excel Password Recovery"

        ];

    },

    portfolio(){

        return [

            "Portfolio desenvolvido em:",
            "",
            "HTML",
            "CSS",
            "JavaScript",
            "",
            "Inspirado em:",
            "Grafana",
            "Zabbix",
            "Windows Terminal"

        ];

    },

    ping(){

        return [

            "PING google.com",

            "Reply from 142.250.218.110",

            "time=18ms",

            "TTL=118"

        ];

    },

    tracert(){

        return [

            "Hop 1 192.168.0.1",

            "Hop 2 ISP",

            "Hop 3 Cloudflare",

            "Hop 4 GitHub"

        ];

    },

    neofetch(){

        return [

            "IH-NOC Portfolio",

            "--------------------------",

            "OS: Portfolio Linux",

            "Kernel: 6.0",

            "Shell: IH Terminal",

            "CPU: Python Developer",

            "Memory: Coffee + Code",

            "Uptime: Always Learning"

        ];

    }


    
};

