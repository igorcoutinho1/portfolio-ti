if (location.protocol === "https:" && location.hostname.endsWith(".vercel.app")) {
    window.va ??= (...args) => (window.vaq ??= []).push(args);

    window.va("beforeSend", event => {
        if (event.type !== "pageview") return null;

        const url = new URL(event.url);
        return { ...event, url: url.origin + url.pathname };
    });

    const script = document.createElement("script");
    script.src = "/_vercel/insights/script.js";
    script.async = true;
    document.head.append(script);
}
