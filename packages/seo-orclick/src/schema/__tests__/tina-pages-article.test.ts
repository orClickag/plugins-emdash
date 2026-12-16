/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { describe, expect, it } from "vitest";
import {
  articleTypes,
  postSchema,
  resolveWebPageType,
  webPageTypes,
} from "../index.js";
import { pageGraph } from "../../metadata/metadata.js";
import { defaults } from "../../core/settings.js";

const base = "https://example.com";
const url = base + "/blog/exemplo/";
const page = { title: "Exemplo", url, siteUrl: base, path: "/blog/exemplo/", canonical: url, siteName: "Site", kind: "content", pageType: "website", image: null, description: null, locale: "pt-BR", preview: false } as const;

describe("EmDash page and article selections", () => {
  it.each(webPageTypes)("renders %s as the page node", (pageType) => {
    expect(
      pageGraph(page, defaults, { pageType, articleType: "auto" }, pageType === "FAQPage" ? [{ _type: "marketing_faq", items: [{ question: "Como?", answer: "Assim." }] }] : undefined)?.["@graph"],
    ).toContainEqual(
      expect.objectContaining({ "@type": pageType, "@id": url + "#webpage" }),
    );
  });
  it("retains legacy page selections and the standalone blog default", () => {
    expect(
      ["about", "contact", "collection", "unit", "general", "unknown"].map(
        resolveWebPageType,
      ),
    ).toEqual([
      "AboutPage",
      "ContactPage",
      "CollectionPage",
      "WebPage",
      "WebPage",
      "WebPage",
    ]);
    expect(postSchema({ title: "Antigo" }, url, base)["@type"]).toBe(
      "BlogPosting",
    );
  });
  it.each(articleTypes)(
    "uses %s and connects editorial metadata to the post",
    (schemaType) => {
      expect(
        postSchema(
          {
            title: "Artigo",
            article: {
              schemaType,
              author: { name: "Ana" },
              keywords: [null, "saúde"],
              articleSection: "Notícias",
              inLanguage: "pt-BR",
            },
          },
          url,
          base,
          true,
        ),
      ).toMatchObject({
        "@type": schemaType,
        author: { "@type": "Person", name: "Ana" },
        keywords: ["saúde"],
        articleSection: "Notícias",
        inLanguage: "pt-BR",
        mainEntityOfPage: { "@id": url + "#webpage" },
        publisher: { "@id": base + "/#organization" },
      });
    },
  );
});
