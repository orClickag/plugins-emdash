import { test } from "vitest";
import assert from "node:assert/strict";
import { analyze } from "../analysis/analyzer.js";
import { language, messages } from "../core/i18n.js";

test("analyzes marketing blocks, optional images and links", () => {
  const result = analyze({ content: [
    { _type: "marketing_hero", headline: "Hero", image: null, primary_cta_url: "/contact" },
    { _type: "marketing_features", headline: "Features", features: [{ title: "First", description: "Useful feature" }] },
    { _type: "marketing_split", image: { src: "/photo.jpg", alt: "" } },
  ] }, { noIndex: true }, "my-page");
  const checks = Object.fromEntries(result.checks.map(check => [check.id, check]));
  assert.equal(checks.headings.detail, "2");
  assert.equal(checks.link.detail, "1");
  assert.equal(checks.images.detail, "1/1");
  assert.equal(checks.indexing.passed, false);
  assert.equal(checks.slug.passed, true);
});

test("reads Portable Text headings and links and handles empty content", () => {
  const result = analyze({ content: [{ _type: "block", style: "h2", children: [{ text: "Heading", marks: ["about"] }], markDefs: [{ _key: "about", _type: "link", href: "/about" }] }] }, {}, null);
  const checks = Object.fromEntries(result.checks.map(check => [check.id, check]));
  assert.equal(checks.headings.detail, "1");
  assert.equal(checks.link.detail, "1");
  assert.equal(checks.images.detail, "0/0");
  assert.equal(checks.slug.passed, false);
});

test("reads text split across spans and ignores unused link definitions and empty image values", () => {
  const result = analyze({ focus_keyword: "portátil", content: [{
    _type: "block", style: "h1",
    children: [{ text: "por" }, { text: "tátil", marks: ["internal"] }],
    markDefs: [
      { _key: "unused", _type: "link", href: "javascript:alert(1)" },
      { _key: "internal", _type: "link", href: "https://site.example/internal" },
    ],
  }, { _type: "image" }] }, {}, "pagina", undefined, "https://site.example");
  const checks = Object.fromEntries(result.checks.map(check => [check.id, check]));
  assert.equal(checks.keywordContent.passed, true);
  assert.equal(checks.hierarchy.detail, "1");
  assert.equal(checks.images.detail, "0/0");
  assert.equal(checks.link.detail, "1");
  assert.equal(result.aio.sources, false);
});

test("selects supported admin locales", () => {
  assert.equal(language("pt-PT"), "pt-BR");
  assert.equal(language("en-US"), "en");
  assert.deepEqual(Object.keys(messages.en).sort(), Object.keys(messages["pt-BR"]).sort());
});

test("checks a supplied focus keyword and proposes existing text without modifying it", () => {
  const data = { title: "Café artesanal", focus_keyword: "CAFÉ", content: [{ _type: "marketing_hero", subheadline: "Café feito com cuidado" }] };
  const result = analyze(data, { description: "Bebida artesanal" }, "cafe");
  const checks = Object.fromEntries(result.checks.map(check => [check.id, check]));
  assert.equal(checks.keywordTitle.passed, true);
  assert.equal(checks.keywordDescription.passed, false);
  assert.equal(checks.keywordContent.passed, true);
  assert.equal(result.suggestions.description, "Café feito com cuidado");
  assert.equal(data.title, "Café artesanal");
  assert.equal(analyze({}, {}, "page").checks.some(check => check.id === "keywordTitle"), false);
});


test("detects skipped and duplicate headings, unsafe links and decorative images", () => {
  const result = analyze({ content: [
    { _type: "marketing_hero", headline: "Hero", primary_cta_url: "javascript:alert(1)" },
    { _type: "marketing_text", body: [{ _type: "block", style: "h4", children: [{ text: "Skipped heading" }] }] },
    { _type: "marketing_hero", headline: "Extra hero" },
    { _type: "marketing_cta", headline: "CTA", image: { src: "/decorative.jpg" } },
    { _type: "marketing_logos", items: [{ name: "Company", logo: { src: "/logo.svg" } }] },
    { _type: "marketing_split", headline: "Help", cta_url: "https://example.org", image: null },
  ] }, { robots: "noindex, follow" }, "valid-slug");
  const checks = Object.fromEntries(result.checks.map((check) => [check.id, check]));
  assert.equal(checks.hierarchy.detail, "2");
  assert.equal(checks.link.passed, false);
  assert.equal(result.metrics.invalidLinks, 1);
  assert.equal(result.metrics.missingAlt, 0);
  assert.equal(result.aio.sources, true);
  assert.equal(checks.indexing.passed, false);
});
