import { element, externalLink } from "./renderer.js";

const formatDate = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC"
});

function certificateItem(cert) {
  const completed = cert.date ? formatDate.format(new Date(cert.date + "T00:00:00Z")) : "";
  const title = element("span", cert.title, { className: "certificate-name" });
  const meta = element("span", [cert.institution, completed, cert.hours && cert.hours + " h"].filter(Boolean).join(" · "), { className: "meta" });

  if (!cert.image && !cert.link && !cert.description) {
    const row = element("div", "", { className: "certificate certificate-text" });
    row.append(element("p", cert.title, { className: "certificate-name" }), element("p", meta.textContent, { className: "meta" }));
    return row;
  }

  const details = element("details", "", { className: "certificate" });
  const summary = element("summary");
  const body = element("div", "", { className: "certificate-body" });
  summary.append(title, meta);
  details.append(summary, body);
  if (cert.description) body.append(element("p", cert.description));
  if (cert.image) {
    body.append(element("img", "", {
      src: cert.image,
      alt: "Comprovante de " + cert.title,
      loading: "lazy",
      decoding: "async",
      width: cert.width,
      height: cert.height
    }), externalLink("Abrir comprovante", cert.image));
  }
  if (cert.link) body.append(externalLink("Ver credencial", cert.link));
  return details;
}

export function renderCertificates(certificates) {
  const container = document.querySelector("#certificates-container");
  if (certificates.length) {
    container.replaceChildren(...certificates.map(certificateItem));
  } else {
    container.replaceChildren(element("p", "Não foi possível carregar a lista de certificados."));
  }
}
