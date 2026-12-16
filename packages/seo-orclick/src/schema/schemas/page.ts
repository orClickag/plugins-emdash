/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { SchemaReference } from "./types.js";

export type WebPageInput = {
  title: string;
  description?: string | null;
  url: string;
  websiteUrl: string;
  image?: string | null;
  publisher?: boolean;
  inLanguage?: string | null;
  isPartOf?: SchemaReference | null;
  breadcrumb?: SchemaReference | null;
  mainEntity?: SchemaReference | null;
  datePublished?: string | null;
  dateModified?: string | null;
};
export function buildWebPageSchema(input: WebPageInput) {
  return {
    "@type": "WebPage",
    "@id": `${input.url}#webpage`,
    url: input.url,
    name: input.title,
    ...(input.description && { description: input.description }),
    ...(input.image && { image: new URL(input.image, input.url).href }),
    ...(input.publisher && {
      publisher: {
        "@id": `${input.websiteUrl.replace(/\/$/, "")}/#organization`,
      },
    }),
    ...(input.inLanguage && { inLanguage: input.inLanguage }),
    ...(input.isPartOf && { isPartOf: input.isPartOf }),
    ...(input.breadcrumb && { breadcrumb: input.breadcrumb }),
    ...(input.mainEntity && { mainEntity: input.mainEntity }),
    ...(input.datePublished && { datePublished: input.datePublished }),
    ...(input.dateModified && { dateModified: input.dateModified }),
  };
}
