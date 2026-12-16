import { describe, expect, it } from "vitest";
import { extractFaqItems } from "../emdash/faq.js";
import { buildFaqSchema } from "../schemas/faq.js";
import { JsonLd } from "../jsonld.js";

describe("FAQ extraction", () => {
  it("extracts complete questions from marketing and Portable Text FAQ blocks", () => {
    const result = extractFaqItems([
      { _type: "marketing_faq", items: [{ question: "How?", answer: "Carefully." }, { question: "Empty", answer: "" }] },
      { _type: "faq", questions: [{ question: "Why?", answer: [{ _type: "block", children: [{ text: "For " }, { text: "you." }] }] }] },
      { _type: "marketing_features", items: [{ question: "Not FAQ", answer: "Ignore" }] },
    ]);
    expect(result).toEqual([{ question: "How?", answer: "Carefully." }, { question: "Why?", answer: "For you." }]);
    expect(buildFaqSchema(result, "help", "https://example.com")?.mainEntity).toHaveLength(2);
  });
  it("handles cycles, missing data and script-like text safely", () => {
    const cyclic: Record<string, unknown> = { _type: "marketing_faq", items: [{ question: "Q", answer: "</script>" }] };
    cyclic.self = cyclic;
    expect(extractFaqItems(null)).toEqual([]);
    const json = JsonLd(buildFaqSchema(extractFaqItems(cyclic), "", "https://example.com")!);
    expect(json).not.toContain("</script>");
    expect(JSON.parse(json).mainEntity[0].acceptedAnswer.text).toBe("</script>");
  });
  it("extracts question headings with subsequent paragraphs only", () => {
    const block = (style: string, ...spans: string[]) => ({ _type: "block", style, children: spans.map(text => ({ _type: "span", text })) });
    expect(extractFaqItems([
      block("h2", "Como funciona?"),
      block("normal", "Resposta ", "completa."),
      block("normal", "Outro parágrafo."),
      block("h2", "Outro assunto"),
      block("normal", "Não é resposta."),
      block("h3", "Sem resposta?"),
    ])).toEqual([{ question: "Como funciona?", answer: "Resposta completa.\n\nOutro parágrafo." }]);
  });
});
