const form = document.getElementById("solicitacao");
const button = form.querySelector("button[type=submit]");
const buttonLabel = button.firstChild;
const status = document.getElementById("resultado");
const notice = document.getElementById("modo-formulario");
const attachment = document.getElementById("anexo");
const panels = Array.from(form.querySelectorAll(".request-panel"));
let submissionId;
let mode;

const previewTests = {
    "telegram-test": {
        channel: "telegram",
        label: "Enviar teste ao Telegram ",
        notice: "Prévia protegida. O teste envia um PDF fictício à conversa privada com o bot.",
        pending: "Enviando um PDF fictício ao Telegram…",
        error: "Não consegui confirmar o teste no Telegram."
    },
    "gmail-test": {
        channel: "gmail",
        label: "Enviar e-mail de teste ",
        notice: "Prévia protegida. O teste envia um e-mail fictício ao endereço de destino configurado.",
        pending: "Enviando um e-mail fictício pelo Gmail…",
        error: "Não consegui confirmar o teste no Gmail."
    }
};

for (const group of form.querySelectorAll("[data-required-group]")) {
    const inputs = Array.from(group.querySelectorAll("input"));
    const validate = () => inputs[0].setCustomValidity(inputs.some(input => input.checked) ? "" : "Selecione pelo menos uma opção neste grupo.");
    group.addEventListener("change", validate);
    validate();
}

attachment.addEventListener("change", () => {
    const file = attachment.files[0];
    attachment.setCustomValidity(file?.size > 2_000_000 ? "Selecione uma imagem de até 2 MB." : "");
});

form.addEventListener("input", () => {
    submissionId = undefined;
    status.textContent = "";
});

function showResult(message, state) {
    status.dataset.state = state;
    status.textContent = message;
    status.focus();
}

async function sendPreviewTest(test) {
    button.disabled = true;
    status.textContent = test.pending;
    try {
        const response = await fetch(form.action, {
            method: "POST",
            headers: { Accept: "application/json", "X-Contact-Test": test.channel },
            signal: AbortSignal.timeout(12_000)
        });
        const result = await response.json();
        showResult(result.message, response.ok ? "success" : "error");
    } catch {
        showResult(test.error, "error");
    } finally {
        button.disabled = false;
    }
}

fetch(form.action, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(6000) })
    .then(response => response.json())
    .then(result => {
        mode = result.mode;
        if (mode === "live") return;
        const test = previewTests[mode];
        if (test) {
            for (const panel of panels) panel.hidden = true;
            form.noValidate = true;
            document.getElementById("envio-aviso").hidden = true;
            buttonLabel.textContent = test.label;
            notice.textContent = test.notice;
            notice.hidden = false;
            return;
        }
        const setupMessages = {
            "deployment-url": "Para enviar o teste, abra o endereço específico da implantação de prévia.",
            "bot-token": "O teste do Telegram precisa do token do bot nas variáveis privadas da prévia.",
            "private-chat": "O teste do Telegram precisa do ID numérico da conversa privada com o bot.",
            "gmail-oauth": "O teste de e-mail precisa da autorização do Gmail nas variáveis privadas da prévia.",
            "addresses": "Configure o remetente e o e-mail de destino nas variáveis privadas da prévia."
        };
        notice.textContent = setupMessages[result.telegramSetup ?? result.gmailSetup] ?? (mode === "preview"
            ? "Prévia para teste. Use dados fictícios. Nenhuma mensagem será enviada."
            : "O envio está indisponível. Você pode me chamar pelo LinkedIn.");
        notice.hidden = false;
    })
    .catch(() => {});

form.addEventListener("submit", async event => {
    event.preventDefault();
    const test = previewTests[mode];
    if (test) {
        await sendPreviewTest(test);
        return;
    }
    if (mode === "unavailable") {
        showResult("O envio está indisponível. Você pode me chamar pelo LinkedIn.", "error");
        return;
    }
    if (mode === "preview") {
        showResult("Teste concluído. Os campos foram validados e nenhuma mensagem foi enviada.", "success");
        return;
    }
    submissionId ??= crypto.randomUUID();
    const data = new FormData(form);
    data.set("id", submissionId);
    button.disabled = true;
    for (const panel of panels) panel.disabled = true;
    buttonLabel.textContent = "Enviando… ";
    status.textContent = "Aguarde enquanto envio sua solicitação.";
    try {
        const response = await fetch(form.action, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: data,
            signal: AbortSignal.timeout(43_000)
        });
        const result = await response.json();
        if (result.status === "sent" || result.status === "partial") {
            form.reset();
            for (const group of form.querySelectorAll("[data-required-group]")) group.dispatchEvent(new Event("change"));
            submissionId = undefined;
        }
        showResult(result.message, response.ok ? "success" : "error");
    } catch {
        showResult("Não consegui confirmar o envio. Tente novamente sem alterar os dados para evitar duplicidade.", "error");
    } finally {
        for (const panel of panels) panel.disabled = false;
        button.disabled = false;
        buttonLabel.textContent = "Enviar solicitação ";
    }
});
