import { createHmac, randomUUID } from "node:crypto";
import {
    authorizeGmail, isMailAddress, prepareEmail, readDeliveryConfig, redis, requestPdf, requestText, sendEmail, sendTelegram, sendWhatsApp
} from "../lib/contact-delivery.mjs";

const limits = { imageBytes: 2_000_000, bodyBytes: 2_100_000 };
const options = {
    tipo: {
        produto: "Orçamento de produto", servico: "Orçamento de serviço", servidores: "Servidores",
        redes: "Consultoria de redes", automacao: "Desenvolvimento de automações", duvida: "Dúvida", outro: "Outro"
    },
    area: {
        infraestrutura: "Infraestrutura e redes", sistemas: "Servidores e sistemas (Linux, Windows e ERP)",
        monitoramento: "Monitoramento e Zabbix", scripts: "Automações e scripts", suporte: "Suporte técnico",
        consultoria: "Consultoria em TI", outro: "Outra"
    },
    urgencia: { critica: "Crítica / emergencial", moderada: "Moderada", planejamento: "Planejamento / projeto futuro" },
    origem: { indicacao: "Indicação", busca: "Google / busca na web", redes: "LinkedIn / redes sociais", outro: "Outro" }
};

const claim = `
local state = redis.call("HGET", KEYS[1], "state")
if state then
    if redis.call("HGET", KEYS[1], "digest") ~= ARGV[1] then return "conflict" end
    if state == "sent" or state == "partial" then return state end
    if tonumber(redis.call("HGET", KEYS[1], "until")) > tonumber(ARGV[2]) then return "busy" end
    if state == "email-pending" then return state end
else
    local count = redis.call("INCR", KEYS[2])
    if count == 1 then redis.call("EXPIRE", KEYS[2], 3600) end
    if count > 5 then return "limited" end
    state = "new"
end
redis.call("HSET", KEYS[1], "state", state, "digest", ARGV[1], "until", tonumber(ARGV[2]) + 55)
redis.call("EXPIRE", KEYS[1], 86400)
return state
`;

function reply(request, code, status, message, protocol) {
    const headers = {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer"
    };
    if (request.headers.get("accept")?.includes("application/json")) {
        return Response.json({ status, message, protocol }, { status: code, headers });
    }
    return new Response(`<!doctype html>
<html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Solicitação | Igor Coutinho</title>
<link rel="stylesheet" href="/assets/css/variables.css">
<link rel="stylesheet" href="/assets/css/style.css">
<link rel="stylesheet" href="/assets/css/contato.css">
<main class="shell privacy-content"><h1>Solicitação</h1><p>${message}</p><div class="button-group">
<a class="button primary" href="/contato/">Voltar ao contato</a>
<a class="button" href="https://www.linkedin.com/in/igorhcoutinho/">Falar no LinkedIn</a>
</div></main></html>`, { status: code, headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
}

function readString(form, key, length) {
    const value = form.get(key);
    if (value === null) return "";
    if (typeof value !== "string" || value.length > length) throw new Error("Revise o tamanho dos campos.");
    return value.replace(/[\p{Cc}\p{Cf}]/gu, char => char === "\n" || char === "\t" ? char : "").replaceAll("\t", " ").trim();
}

function labelFor(key, value) {
    if (!Object.hasOwn(options[key], value)) throw new Error("Revise as opções selecionadas.");
    return options[key][value];
}

function readGroup(form, key, message) {
    const values = [...new Set(form.getAll(key))];
    if (values.length === 0) throw new Error(message);
    return values.map(value => labelFor(key, value));
}

async function readAttachment(file) {
    if (file === null || (file instanceof Blob && file.size === 0)) return null;
    const types = ["image/png", "image/jpeg"];
    if (!(file instanceof Blob) || !types.includes(file.type) || file.size > limits.imageBytes) {
        throw new Error("Selecione uma imagem PNG ou JPEG de até 2 MB.");
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    const png = file.type === "image/png";
    const validPng = png && bytes.length >= 33 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
        && bytes.toString("ascii", 12, 16) === "IHDR"
        && bytes.readUInt32BE(16) > 0 && bytes.readUInt32BE(20) > 0
        && bytes.readUInt32BE(16) * bytes.readUInt32BE(20) <= 8_000_000;
    const validJpeg = !png && bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8;
    if (!validPng && !validJpeg) throw new Error("A captura está inválida ou tem resolução muito alta.");
    return { type: file.type, bytes };
}

async function readRequest(form) {
    const data = {
        nome: readString(form, "nome", 120).replaceAll("\n", " "),
        email: readString(form, "email", 254),
        telefone: readString(form, "telefone", 32).replaceAll("\n", " "),
        tipo: readGroup(form, "tipo", "Selecione pelo menos um tipo de solicitação."),
        area: readGroup(form, "area", "Selecione pelo menos uma área de atuação."),
        descricao: readString(form, "descricao", 3000)
    };
    if (!data.nome || !isMailAddress(data.email) || !data.descricao) {
        throw new Error("Informe seu nome, um e-mail válido e a descrição da solicitação.");
    }
    data.urgencia = labelFor("urgencia", readString(form, "urgencia", 32));
    const origem = readString(form, "origem", 32);
    data.origem = origem ? labelFor("origem", origem) : "";
    data.attachment = await readAttachment(form.get("anexo"));
    return data;
}

function receipt(request, state, protocol) {
    const message = state === "sent"
        ? "Solicitação encaminhada. Guarde o protocolo " + protocol + ". Vou responder pelo e-mail informado."
        : "Sua solicitação foi encaminhada por e-mail. O envio aos demais canais pode estar incompleto. Seu protocolo é " + protocol + ".";
    return reply(request, 200, state, message, protocol);
}

function unconfirmedEmail(request, protocol) {
    return reply(request, 503, "email-unconfirmed", "Não consegui confirmar se o e-mail chegou. Fale comigo pelo LinkedIn e informe o protocolo " + protocol + ".", protocol);
}

async function testTelegram(request, config) {
    const protocol = "IH-TESTE";
    try {
        const text = "Teste da integração do portfólio\n\nExemplo fictício de uma solicitação de suporte.";
        const pdf = await requestPdf(text, {}, protocol);
        await sendTelegram(config, pdf, protocol);
        return reply(request, 200, "test-sent", "O Telegram aceitou o teste. Confira o PDF na conversa privada com o bot.");
    } catch {
        return reply(request, 502, "error", "O Telegram não confirmou o teste. Confira o token, o ID do chat privado e se você enviou /start ao bot.");
    }
}

async function testGmail(request, config) {
    if (request.headers.get("x-contact-check") === "authorization") {
        try {
            await authorizeGmail(config);
            return reply(request, 200, "gmail-authorized", "O Google confirmou a autorização de envio do Gmail.");
        } catch (error) {
            const messages = {
                invalid_client: "O Google rejeitou o ID ou o segredo do cliente OAuth.",
                invalid_grant: "O Google rejeitou o token de atualização. Gere outro com o mesmo cliente OAuth.",
                invalid_scope: "Autorize somente o escopo gmail.send.",
                unauthorized_client: "O cliente OAuth não está autorizado para renovar o token."
            };
            const code = Object.hasOwn(messages, error.code) ? error.code : "oauth_unavailable";
            return reply(request, 502, code, messages[code] ?? "O Google não confirmou a autorização do Gmail.");
        }
    }
    const protocol = "IH-TESTE-EMAIL-" + randomUUID().slice(0, 8).toUpperCase();
    const text = "Teste de envio do formulário do portfólio IH NOC.\n\nEsta é uma solicitação fictícia. Protocolo " + protocol + ".";
    try {
        const email = await prepareEmail(config, { email: "teste@example.com" }, text, protocol);
        if (!(await sendEmail(email))) throw new Error("O Gmail recusou o envio.");
        return reply(request, 200, "test-sent", "O Gmail aceitou o teste. Procure pelo protocolo " + protocol + " na caixa de entrada.", protocol);
    } catch {
        return reply(request, 502, "error", "O Gmail não confirmou o teste. Confira a autorização de envio e os endereços configurados na prévia.");
    }
}

export function GET(request) {
    const hostname = request ? new URL(request.url).hostname : undefined;
    const { mode, telegramSetup, gmailSetup } = readDeliveryConfig(process.env, hostname);
    return Response.json({ mode, telegramSetup, gmailSetup }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    const crossSite = request.headers.get("sec-fetch-site") === "cross-site";
    if (crossSite || (origin && origin !== url.origin)) {
        return reply(request, 403, "invalid", "Envie sua solicitação pela página do portfólio.");
    }
    const { mode, config } = readDeliveryConfig(process.env, url.hostname);
    const testChannel = { "telegram-test": "telegram", "gmail-test": "gmail" }[mode];
    if (testChannel) {
        if (origin !== url.origin || request.headers.get("x-contact-test") !== testChannel) {
            return reply(request, 403, "invalid", "Use o botão de teste da prévia protegida.");
        }
        return testChannel === "telegram" ? testTelegram(request, config) : testGmail(request, config);
    }
    if (mode === "preview") {
        return reply(request, 200, "preview", "Este formulário está em prévia. Nenhuma mensagem foi enviada.");
    }
    if (mode === "unavailable") {
        return reply(request, 503, "unavailable", "O envio está indisponível. Envie uma mensagem pelo LinkedIn.");
    }
    if (Number(request.headers.get("content-length")) > limits.bodyBytes) {
        return reply(request, 413, "invalid", "O anexo excede o limite de 2 MB.");
    }
    let form;
    try {
        form = await request.formData();
    } catch {
        return reply(request, 400, "invalid", "Não consegui ler a solicitação. Revise os campos e tente novamente.");
    }
    if (form.get("website")) return reply(request, 400, "invalid", "Não consegui validar a solicitação.");

    let data;
    try {
        data = await readRequest(form);
    } catch (error) {
        return reply(request, 422, "invalid", error.message);
    }
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    const hash = value => createHmac("sha256", config.redisToken).update(value).digest("hex");
    const { attachment, ...fields } = data;
    const digest = hash(JSON.stringify(fields) + (attachment ? hash(attachment.bytes) : ""));
    const formId = form.get("id");
    const validId = typeof formId === "string" && /^[a-f0-9-]{36}$/.test(formId);
    const id = hash(validId ? formId : ip + digest);
    const protocol = "IH-" + id.slice(0, 12).toUpperCase();
    const key = "ih:contact:request:" + id;

    try {
        const state = await redis(config, "EVAL", claim, 2, key, "ih:contact:rate:" + hash(ip), digest, Math.floor(Date.now() / 1000));
        if (state === "sent" || state === "partial") return receipt(request, state, protocol);
        if (state === "busy") return reply(request, 409, "busy", "O envio ainda está em processamento. Aguarde um minuto antes de tentar novamente.");
        if (state === "conflict") return reply(request, 409, "invalid", "Os dados mudaram durante a tentativa. Atualize a página antes de enviar outro pedido.");
        if (state === "limited") return reply(request, 429, "limited", "O limite de envios foi atingido. Tente novamente em uma hora.");

        if (state === "email-pending") return unconfirmedEmail(request, protocol);
        if (state === "dispatching") {
            await redis(config, "HSET", key, "state", "partial");
            return receipt(request, "partial", protocol);
        }
        if (state !== "new") throw new Error("Estado de envio inválido.");
        const text = requestText(data, protocol);
        let pdf;
        try {
            pdf = await requestPdf(text, data, protocol);
        } catch {
            await redis(config, "DEL", key);
            return reply(request, 422, "invalid", "Não consegui preparar o documento. Se anexou uma captura, escolha outra imagem ou envie sem anexo.");
        }
        const email = await prepareEmail(config, data, text, protocol);
        await redis(config, "HSET", key, "state", "email-pending");
        try {
            if (!(await sendEmail(email))) {
                await redis(config, "HSET", key, "state", "new");
                return reply(request, 503, "error", "O Gmail recusou o envio. Aguarde um minuto e tente novamente.", protocol);
            }
            await redis(config, "HSET", key, "state", "dispatching");
        } catch {
            console.warn("Envio de e-mail sem confirmação", protocol);
            return unconfirmedEmail(request, protocol);
        }
        const alerts = await Promise.allSettled([sendTelegram(config, pdf, protocol), sendWhatsApp(config, pdf, protocol)]);
        const deliveryState = alerts.every(alert => alert.status === "fulfilled") ? "sent" : "partial";
        if (deliveryState === "partial") {
            console.warn("Entrega parcial", protocol, alerts.map(alert => alert.status).join(","));
        }
        await redis(config, "HSET", key, "state", deliveryState);
        return receipt(request, deliveryState, protocol);
    } catch {
        console.warn("Falha no processamento da solicitação", protocol);
        return reply(request, 503, "error", "Não consegui confirmar o envio. Aguarde um minuto e tente novamente sem alterar os dados.", protocol);
    }
}
