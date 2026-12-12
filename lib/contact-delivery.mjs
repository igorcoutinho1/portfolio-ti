import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { randomUUID } from "node:crypto";

const gmailSendScope = "https://www.googleapis.com/auth/gmail.send";

export function isMailAddress(value) {
    return typeof value === "string" && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value)
        && !/[,:;()[\]"\\]/.test(value);
}

export function readDeliveryConfig(env = process.env, hostname) {
    const config = {
        gmailClientId: env.CONTACT_GMAIL_CLIENT_ID?.trim(),
        gmailClientSecret: env.CONTACT_GMAIL_CLIENT_SECRET?.trim(),
        gmailRefreshToken: env.CONTACT_GMAIL_REFRESH_TOKEN?.trim(),
        emailFrom: env.CONTACT_EMAIL_FROM?.trim(),
        emailTo: env.CONTACT_EMAIL_TO?.trim(),
        telegramToken: env.CONTACT_TELEGRAM_TOKEN?.trim(),
        telegramChat: env.CONTACT_TELEGRAM_CHAT_ID?.trim(),
        whatsappToken: env.CONTACT_WHATSAPP_TOKEN,
        whatsappPhone: env.CONTACT_WHATSAPP_PHONE_ID,
        whatsappTo: env.CONTACT_WHATSAPP_TO,
        whatsappTemplate: env.CONTACT_WHATSAPP_TEMPLATE,
        whatsappVersion: env.CONTACT_WHATSAPP_GRAPH_VERSION || "v24.0",
        redisUrl: env.CONTACT_REDIS_URL,
        redisToken: env.CONTACT_REDIS_TOKEN
    };
    const privateChat = /^[1-9]\d*$/.test(config.telegramChat);
    const deliveryMode = env.CONTACT_DELIVERY?.trim();
    const gmailAuthorized = config.gmailClientId && config.gmailClientSecret && config.gmailRefreshToken;
    const emailAddressesConfigured = isMailAddress(config.emailFrom) && isMailAddress(config.emailTo);
    const live = deliveryMode === "live" && Object.values(config).every(Boolean) && emailAddressesConfigured
        && /^https:\/\/[^/?#]+\.upstash\.io\/?$/.test(config.redisUrl)
        && /^v\d+\.\d+$/.test(config.whatsappVersion)
        && privateChat
        && /^\d+$/.test(config.whatsappPhone) && /^[1-9]\d{7,14}$/.test(config.whatsappTo);
    const preview = env.VERCEL_ENV === "preview";
    if (live) return { config, mode: "live" };
    if (!preview) return { config, mode: "unavailable" };

    const onDeployment = Boolean(env.VERCEL_URL) && hostname === env.VERCEL_URL;
    if (deliveryMode === "gmail-test") {
        let gmailSetup;
        if (!onDeployment) gmailSetup = "deployment-url";
        else if (!gmailAuthorized) gmailSetup = "gmail-oauth";
        else if (!emailAddressesConfigured) gmailSetup = "addresses";
        if (gmailSetup) return { config, mode: "preview", gmailSetup };
        return { config, mode: "gmail-test" };
    }
    if (deliveryMode !== "telegram-test") return { config, mode: "preview" };

    let telegramSetup;
    if (!onDeployment) telegramSetup = "deployment-url";
    else if (!/^\d+:[A-Za-z0-9_-]+$/.test(config.telegramToken)) telegramSetup = "bot-token";
    else if (!privateChat) telegramSetup = "private-chat";
    if (telegramSetup) return { config, mode: "preview", telegramSetup };
    return { config, mode: "telegram-test" };
}

async function providerFetch(url, options, timeout = 6500) {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(timeout), redirect: "error" });
    if (!response.ok) throw new Error("O provedor recusou a operação.");
    return response.json();
}

function postJson(url, body, headers = {}, timeout) {
    return providerFetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body)
    }, timeout);
}

export async function redis(config, ...command) {
    const response = await postJson(config.redisUrl, command, { Authorization: "Bearer " + config.redisToken }, 3500);
    if (response.error || !("result" in response)) throw new Error("Armazenamento temporário indisponível.");
    return response.result;
}

export function requestText(data, protocol) {
    const fields = [
        ["Protocolo", protocol], ["Nome ou razão social", data.nome], ["E-mail", data.email],
        ["Telefone ou WhatsApp", data.telefone], ["Tipo", data.tipo.join(", ")],
        ["Área", data.area.join(", ")], ["Urgência", data.urgencia], ["Como me encontrou", data.origem],
        ["Descrição", data.descricao], ["Anexo", data.attachment ? "Captura de tela" : ""]
    ];
    return fields.filter(([, value]) => value).map(([label, value]) => label + ": " + value).join("\n\n");
}

export async function requestPdf(text, data, protocol) {
    const pdf = await PDFDocument.create();
    pdf.setTitle("Solicitação " + protocol);
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const supported = new Set(font.getCharacterSet());
    const size = 11;
    const maxWidth = 499;
    let page = pdf.addPage([595, 842]);
    let y = 780;
    const addLine = line => {
        if (y < 56) {
            page = pdf.addPage([595, 842]);
            y = 780;
        }
        if (line) page.drawText(line, { x: 48, y, size, font, color: rgb(.09, .12, .1) });
        y -= 16;
    };
    const original = "Solicitação de contato IH NOC\n\n" + text;
    const rendered = Array.from(original, char =>
        char === "\n" || supported.has(char.codePointAt(0)) ? char : "?"
    ).join("");
    for (const paragraph of rendered.split("\n")) {
        let line = "";
        let width = 0;
        for (const char of paragraph) {
            const charWidth = font.widthOfTextAtSize(char, size);
            if (width + charWidth > maxWidth) {
                addLine(line);
                line = "";
                width = 0;
            }
            line += char;
            width += charWidth;
        }
        addLine(line);
    }
    if (original !== rendered) {
        addLine("O arquivo solicitacao.txt preserva os caracteres do texto original.");
        await pdf.attach(new TextEncoder().encode(original), "solicitacao.txt", { mimeType: "text/plain" });
    }
    if (data.attachment) {
        const { bytes, type } = data.attachment;
        const image = await (type === "image/png" ? pdf.embedPng(bytes) : pdf.embedJpg(bytes));
        const diagram = pdf.addPage([595, 842]);
        const sizing = image.scaleToFit(499, 705);
        diagram.drawText("Captura de tela", { x: 48, y: 780, size, font });
        diagram.drawImage(image, { x: 48, y: 750 - sizing.height, ...sizing });
    }
    return new Blob([await pdf.save()], { type: "application/pdf" });
}

function mimeBase64(content) {
    const encoded = Buffer.from(content).toString("base64");
    const lines = [];
    for (let offset = 0; offset < encoded.length; offset += 76) {
        lines.push(encoded.slice(offset, offset + 76));
    }
    return lines.join("\r\n");
}

function gmailRawMessage(config, data, text, protocol) {
    const subject = Buffer.from("Nova solicitação · " + protocol).toString("base64");
    const headers = [
        "From: <" + config.emailFrom + ">",
        "To: <" + config.emailTo + ">",
        "Reply-To: <" + data.email + ">",
        "Subject: =?UTF-8?B?" + subject + "?=",
        "Date: " + new Date().toUTCString().replace("GMT", "+0000"),
        "MIME-Version: 1.0"
    ];
    const textPart = [
        "Content-Type: text/plain; charset=UTF-8",
        "Content-Transfer-Encoding: base64",
        "",
        mimeBase64(text)
    ];
    const attachment = data.attachment;
    if (!attachment) return Buffer.from([...headers, ...textPart, ""].join("\r\n")).toString("base64url");

    const boundary = "ih-" + randomUUID();
    const filename = attachment.type === "image/png" ? "captura.png" : "captura.jpg";
    const lines = [
        ...headers, 'Content-Type: multipart/mixed; boundary="' + boundary + '"',
        "", "--" + boundary, ...textPart,
        "--" + boundary,
        "Content-Type: " + attachment.type,
        "Content-Transfer-Encoding: base64",
        'Content-Disposition: attachment; filename="' + filename + '"',
        "", mimeBase64(attachment.bytes), "--" + boundary + "--", ""
    ];
    return Buffer.from(lines.join("\r\n")).toString("base64url");
}

export async function authorizeGmail(config) {
    const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        body: new URLSearchParams({
            client_id: config.gmailClientId,
            client_secret: config.gmailClientSecret,
            refresh_token: config.gmailRefreshToken,
            grant_type: "refresh_token"
        }),
        signal: AbortSignal.timeout(6500),
        redirect: "error"
    });
    const authorization = await response.json();
    const oauthErrors = ["invalid_client", "invalid_grant", "invalid_scope", "unauthorized_client"];
    if (!response.ok || !authorization.access_token) {
        const code = oauthErrors.includes(authorization.error) ? authorization.error : "oauth_unavailable";
        throw Object.assign(new Error("O Google não confirmou a autorização do Gmail."), { code });
    }
    if (authorization.scope && authorization.scope !== gmailSendScope) {
        throw Object.assign(new Error("A autorização do Gmail deve incluir apenas o escopo de envio."), { code: "invalid_scope" });
    }
    return authorization.access_token;
}

export async function prepareEmail(config, data, text, protocol) {
    const raw = gmailRawMessage(config, data, text, protocol);
    const accessToken = await authorizeGmail(config);
    return { raw, accessToken };
}

export async function sendEmail({ raw, accessToken }) {
    const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + accessToken },
        body: JSON.stringify({ raw }),
        signal: AbortSignal.timeout(6500),
        redirect: "error"
    });
    if (response.status >= 400 && response.status < 500 && response.status !== 408) return false;
    if (!response.ok || !(await response.json()).id) throw new Error("O Gmail não confirmou o envio.");
    return true;
}

export async function sendTelegram(config, pdf, protocol) {
    const body = new FormData();
    body.set("chat_id", config.telegramChat);
    body.set("caption", "Solicitação IH NOC · " + protocol);
    body.set("protect_content", "true");
    body.set("document", pdf, protocol + ".pdf");
    const response = await providerFetch("https://api.telegram.org/bot" + config.telegramToken + "/sendDocument", { method: "POST", body });
    if (!response.ok) throw new Error("O envio por Telegram não foi confirmado.");
}

export async function sendWhatsApp(config, pdf, protocol) {
    const base = "https://graph.facebook.com/" + config.whatsappVersion + "/" + config.whatsappPhone;
    const headers = { Authorization: "Bearer " + config.whatsappToken };
    const body = new FormData();
    body.set("messaging_product", "whatsapp");
    body.set("file", pdf, protocol + ".pdf");
    const media = await providerFetch(base + "/media", { method: "POST", headers, body });
    if (!media.id) throw new Error("A Meta não confirmou o anexo.");
    const response = await postJson(base + "/messages", {
        messaging_product: "whatsapp",
        to: config.whatsappTo,
        type: "template",
        template: {
            name: config.whatsappTemplate,
            language: { code: "pt_BR" },
            components: [{ type: "header", parameters: [{ type: "document", document: { id: media.id, filename: protocol + ".pdf" } }] }]
        }
    }, headers);
    if (!response.messages?.[0]?.id) throw new Error("O envio por WhatsApp não foi confirmado.");
}
