/* =====================================================
   DEMO ENGINE
===================================================== */

const demoSequence = [

    {
        command: "python webpulse.py",

        output: [

            "[INFO] Initializing WebPulse...",
            "[INFO] Loading Monitor...",
            "[SUCCESS] SSL Monitor Started",
            "[SUCCESS] Monitoring 38 Hosts",
            ""

        ]

    },

    {
        command: "python network.py",

        output: [

            "[INFO] Running Network Diagnostics...",
            "[SUCCESS] Gateway OK",
            "[SUCCESS] DNS OK",
            "[SUCCESS] Internet Online",
            "[SUCCESS] Average Latency: 18 ms",
            ""

        ]

    },

    {
        command: "ping google.com",

        output: [

            "Reply from 142.250.218.110",

            "time=18ms",

            "TTL=118",

            ""

        ]

    },

    {
        command: "tracert github.com",

        output: [

            "Hop 1 192.168.0.1",

            "Hop 2 ISP Gateway",

            "Hop 3 Cloudflare",

            "Hop 4 GitHub",

            ""

        ]

    },

    {
        command: "docker ps",

        output: [

            "webpulse      Up 12 days",

            "monitor-api   Up 7 days",

            "grafana       Up 20 days",

            ""

        ]

    },

    {
        command: "git status",

        output: [

            "On branch main",

            "Working tree clean",

            ""

        ]

    }

];