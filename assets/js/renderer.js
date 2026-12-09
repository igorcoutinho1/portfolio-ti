export function element(tag, text, options = {}) {
  const node = Object.assign(document.createElement(tag), options);
  if (text) node.textContent = text;
  return node;
}

export function externalLink(label, href) {
  return element("a", label, { href, target: "_blank", rel: "noopener noreferrer" });
}
