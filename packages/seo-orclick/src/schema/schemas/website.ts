/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export type WebsiteInput = {
  url: string;
  name: string;
  description?: string | null;
  inLanguage?: string | null;
  publisher?: boolean;
  searchTemplate?: string;
};

export function buildWebsiteSchema(input: WebsiteInput) {
  const base = input.url.replace(/\/$/, "");
  return {
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: `${base}/`,
    name: input.name,
    ...(input.description && { description: input.description }),
    ...(input.inLanguage && { inLanguage: input.inLanguage }),
    ...(input.searchTemplate && { potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: input.searchTemplate },
      "query-input": "required name=search_term_string",
    } }),
    ...(input.publisher && { publisher: { "@id": `${base}/#organization` } }),
  };
}
