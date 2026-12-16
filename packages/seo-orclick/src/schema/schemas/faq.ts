/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

interface FaqItem {
  question: string;
  answer: string;
}

export function buildFaqSchema(
  items: FaqItem[],
  slug: string | null | undefined,
  websiteUrl: string,
) {
  if (!items.length) return null;

  const segments = (slug ?? "").split("/").filter(Boolean);
  const base = websiteUrl.replace(/\/+$/, "");
  const fullUrl = segments.length
    ? `${base}/${segments.join("/")}`
    : `${base}/`;

  return {
    "@type": "FAQPage",
    "@id": `${fullUrl}#faq`,
    url: fullUrl,
    mainEntity: items.map((q) => ({
      "@type": "Question",
      name: q.question,
      acceptedAnswer: { "@type": "Answer", text: q.answer },
    })),
  };
}
