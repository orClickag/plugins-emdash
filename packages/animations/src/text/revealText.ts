const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const DECODED_HTML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&nbsp;": " ",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char] ?? char);
}

export function decodeHtml(value: string): string {
  return value.replace(
    /&(amp|lt|gt|quot|nbsp);|&#39;/g,
    (entity) => DECODED_HTML_ENTITIES[entity] ?? entity
  );
}

export function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, "");
}

export function renderToken(token: string): string {
  if (/^\s+$/.test(token)) {
    return Array.from(token)
      .map(() => '<span class="split-char" aria-hidden="true" style="display:inline-block">&#160;</span>')
      .join("");
  }
  const segments = typeof Intl.Segmenter === "function"
    ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(token), ({ segment }) => segment)
    : Array.from(token);
  const chars = segments
    .map(
      (char) =>
        `<span class="split-char" aria-hidden="true" style="display:inline-block">${escapeHtml(char)}</span>`,
    )
    .join("");
  return `<span class="split-word" style="white-space:nowrap;display:inline-block">${chars}</span>`;
}

