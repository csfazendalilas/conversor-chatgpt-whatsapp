const richInput = document.getElementById("richInput");
const waOutput = document.getElementById("waOutput");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");
const copyStatus = document.getElementById("copyStatus");

function normalizeSpaces(text) {
  return text.replace(/\u00a0/g, " ");
}

function joinLines(text) {
  return text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function wrapText(text, marker) {
  const clean = text.trim();
  if (!clean) return "";
  return `${marker}${clean}${marker}`;
}

function nodeToWhatsApp(node, context = {}) {
  if (node.nodeType === Node.TEXT_NODE) {
    return normalizeSpaces(node.textContent || "");
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return "";
  }

  const el = node;
  const tag = el.tagName.toLowerCase();
  const children = Array.from(el.childNodes)
    .map((child) => nodeToWhatsApp(child, context))
    .join("");

  if (tag === "br") return "\n";

  if (tag === "strong" || tag === "b") {
    return wrapText(children, "*");
  }

  if (tag === "em" || tag === "i") {
    return wrapText(children, "_");
  }

  if (tag === "s" || tag === "strike" || tag === "del") {
    return wrapText(children, "~");
  }

  if (tag === "code") {
    return wrapText(children, "`");
  }

  if (tag === "pre") {
    const clean = children.trim();
    return clean ? `\`\`\`\n${clean}\n\`\`\`\n` : "";
  }

  if (tag === "li") {
    return `- ${children.trim()}\n`;
  }

  if (tag === "ul" || tag === "ol") {
    const items = Array.from(el.children)
      .filter((child) => child.tagName && child.tagName.toLowerCase() === "li")
      .map((child) => nodeToWhatsApp(child, context))
      .join("");
    return `${items}\n`;
  }

  if (tag === "p" || tag === "div" || tag === "section" || tag === "article") {
    const clean = children.trim();
    return clean ? `${clean}\n\n` : "";
  }

  if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4" || tag === "h5" || tag === "h6") {
    const clean = children.trim();
    return clean ? `*${clean.toUpperCase()}*\n\n` : "";
  }

  return children;
}

function convertToWhatsAppFormat() {
  const converted = Array.from(richInput.childNodes)
    .map((node) => nodeToWhatsApp(node))
    .join("");

  waOutput.value = joinLines(converted);
}

richInput.addEventListener("input", convertToWhatsAppFormat);
richInput.addEventListener("paste", () => {
  window.setTimeout(convertToWhatsAppFormat, 0);
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(waOutput.value);
    copyStatus.textContent = "Copiado. Agora cole no WhatsApp Web.";
  } catch (error) {
    copyStatus.textContent = "Nao foi possivel copiar automaticamente.";
  }
});

clearBtn.addEventListener("click", () => {
  richInput.innerHTML = "";
  waOutput.value = "";
  copyStatus.textContent = "";
  richInput.focus();
});
