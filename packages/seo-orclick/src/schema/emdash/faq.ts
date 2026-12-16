/** Extract visible FAQ entries from marketing repeaters and explicit FAQ blocks. */
export function extractFaqItems(content: unknown): Array<{ question: string; answer: string }> {
  const items: Array<{ question: string; answer: string }> = [];
  const seen = new Set<object>();
  function text(value: unknown): string {
    if (typeof value === "string") return value.trim();
    if (Array.isArray(value)) return value.map(text).filter(Boolean).join(" ");
    if (!value || typeof value !== "object") return "";
    const node = value as Record<string, unknown>;
    if (typeof node.text === "string") return node.text.trim();
    return Array.isArray(node.children)
      ? node.children.map((child: unknown) => child && typeof child === "object" && typeof (child as Record<string, unknown>).text === "string" ? (child as Record<string, string>).text : "").join("").trim()
      : "";
  }
  function walk(value: unknown, depth: number): void {
    if (!value || typeof value !== "object" || depth > 30 || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      let question = "";
      let paragraphs: string[] = [];
      const flush = () => {
        if (question && paragraphs.length) items.push({ question, answer: paragraphs.join("\n\n") });
        question = "";
        paragraphs = [];
      };
      for (const item of value) {
        if (!item || typeof item !== "object" || Array.isArray(item) || (item as Record<string, unknown>)._type !== "block") {
          flush();
          continue;
        }
        const block = item as Record<string, unknown>;
        const valueText = text(block);
        if (typeof block.style === "string" && /^h[2-6]$/.test(block.style)) {
          flush();
          if (/[?？]$/.test(valueText)) question = valueText;
        } else if (question && (!block.style || block.style === "normal") && !block.listItem && valueText) {
          paragraphs.push(valueText);
        } else {
          flush();
        }
      }
      flush();
      for (const item of value) walk(item, depth + 1);
      return;
    }
    const node = value as Record<string, unknown>;
    if (node._type === "marketing_faq" || node._type === "faq") {
      const entries = Array.isArray(node.items) ? node.items : Array.isArray(node.questions) ? node.questions : [];
      for (const entry of entries) {
        if (!entry || typeof entry !== "object") continue;
        const item = entry as Record<string, unknown>;
        const question = text(item.question);
        const answer = text(item.answer);
        if (question && answer) items.push({ question, answer });
      }
    }
    for (const child of Object.values(node)) walk(child, depth + 1);
  }
  walk(content, 0);
  return items;
}
