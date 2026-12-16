/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { describe, expect, it } from "vitest";
import { pageGraph } from "../../metadata/metadata.js";
import { defaults, normalizeSettings } from "../../core/settings.js";
import { buildFaqSchema, buildLocalBusinessSchema, buildProductSchema, buildServiceSchema } from "../index.js";

const base = "https://example.com";
const page = {
  kind: "content", pageType: "website", url: `${base}/page/`, path: "/page/",
  siteUrl: base, canonical: `${base}/page/`, preview: false,
  title: "Página — Site", pageTitle: "Página", siteName: "Site",
  image: "/images/page.jpg", description: "Conteúdo visível.", locale: "pt-BR",
} as const;
const settings = { ...defaults, name: "Org" };

describe("EmDash site graph", () => {
  it("publishes the search target and home label from the structured data form", () => {
    const searchTemplate = base + "/search?q={search_term_string}";
    const saved = normalizeSettings({ ...settings, searchTemplate, homeLabel: "Início" });
    expect(saved).toBeTruthy();
    const nodes = pageGraph(page, saved!)?.["@graph"];
    expect(nodes).toContainEqual(expect.objectContaining({
      "@type": "WebSite", potentialAction: expect.objectContaining({
        target: { "@type": "EntryPoint", urlTemplate: searchTemplate },
      }),
    }));
    expect(nodes).toContainEqual(expect.objectContaining({
      "@type": "BreadcrumbList", itemListElement: expect.arrayContaining([expect.objectContaining({ name: "Início" })]),
    }));
    expect(normalizeSettings({ ...settings, searchTemplate: base })).toBeNull();
  });

  it("preserves complete representative graphs", () => {
    expect({
      home: pageGraph({ ...page, url: base, path: "/", canonical: base }, settings),
      about: pageGraph(page, settings, { pageType: "AboutPage", articleType: "auto" }),
      article: pageGraph({
        ...page, pageType: "article", articleMeta: { author: "Ana", publishedTime: "2026-02-01" },
      }, settings, { pageType: "WebPage", articleType: "NewsArticle" }),
      faq: pageGraph(page, settings, undefined, [
        { _type: "marketing_faq", items: [{ question: "Visível?", answer: "Sim." }] },
      ]),
    }).toMatchSnapshot();
  });

  it.each(["AboutPage", "ContactPage", "CollectionPage"])("connects %s to the site and canonical breadcrumb", (pageType) => {
    const nodes = pageGraph(page, settings, { pageType, articleType: "auto" })?.["@graph"];
    expect(nodes).toContainEqual(expect.objectContaining({
      "@type": pageType, "@id": `${base}/page/#webpage`,
      isPartOf: { "@id": `${base}/#website` },
      breadcrumb: { "@id": `${base}/page/#breadcrumb` },
    }));
  });

  it("respects explicit breadcrumbs and discards invalid URLs", () => {
    expect(pageGraph({ ...page, canonical: "javascript:alert(1)", image: "data:text/html,abc", breadcrumbs: [] }, settings)?.["@graph"])
      .toContainEqual(expect.objectContaining({ "@id": `${base}/page/#webpage`, url: page.url }));
    const nodes = pageGraph({ ...page, breadcrumbs: [] }, settings)?.["@graph"] ?? [];
    expect(nodes.some((node) => node["@type"] === "BreadcrumbList")).toBe(false);
    expect(pageGraph({ ...page, canonical: null, url: "invalid" }, settings)).toBeNull();
  });

  it("uses the public origin without copying request parameters when no canonical was supplied", () => {
    const graph = pageGraph({ ...page, url: "http://127.0.0.1:4321/page/?utm_source=test", canonical: null }, settings);
    expect(graph?.["@graph"]).toContainEqual(expect.objectContaining({ "@id": `${base}/page/#webpage`, url: `${base}/page/` }));
  });

  it("emits a single FAQ node with unique, complete questions", () => {
    const faq = { _type: "marketing_faq", items: [
      { question: "Visível?", answer: "Sim." },
      { question: "Visível?", answer: "Sim." },
      { question: "Sem resposta?", answer: "" },
    ] };
    const nodes = pageGraph(page, settings, { pageType: "FAQPage", articleType: "none" }, [faq])?.["@graph"] ?? [];
    const faqs = nodes.filter((node) => node["@type"] === "FAQPage");
    expect(faqs).toHaveLength(1);
    expect(faqs[0]).toMatchObject({ mainEntity: [{ "@type": "Question", name: "Visível?", acceptedAnswer: { "@type": "Answer", text: "Sim." } }] });
  });

  it("honors graph settings and an entry's FAQ preference", () => {
    const body = [{ _type: "marketing_faq", items: [{ question: "Visível?", answer: "Sim." }] }];
    const graph = pageGraph(page, { ...defaults, websiteEnabled: false, breadcrumbsEnabled: false }, {
      pageType: "AboutPage", articleType: "none", faqEnabled: false,
    }, body);
    expect(graph?.["@graph"]).toEqual([expect.objectContaining({ "@type": "AboutPage" })]);
    expect(graph?.["@graph"][0]).not.toHaveProperty("isPartOf");
    expect(pageGraph(page, { ...defaults, faqEnabled: false }, undefined, body)?.["@graph"])
      .not.toContainEqual(expect.objectContaining({ "@type": "FAQPage" }));
  });

  it("omits empty FAQ and optional product offers", () => {
    expect(buildFaqSchema([], "/page", base)).toBeNull();
    expect(buildProductSchema({ name: "Produto", url: base })).not.toHaveProperty("offers");
  });

  it("builds standalone service and local business nodes", () => {
    expect(buildServiceSchema({ name: "Cuidados", url: `${base}/service` })).toMatchObject({ "@type": "Service", name: "Cuidados" });
    const unit = buildLocalBusinessSchema({
      id: `${base}/unit#unit`, url: `${base}/unit/`, name: "Unidade", image: "/images/unit.jpg",
      address: { streetAddress: "", addressLocality: null },
      socialProfiles: ["javascript:alert(1)", `${base}/profile`],
    });
    expect(unit.image).toBe(`${base}/images/unit.jpg`);
    expect(unit).not.toHaveProperty("address");
    expect(unit.sameAs).toEqual([`${base}/profile`]);
  });
});
