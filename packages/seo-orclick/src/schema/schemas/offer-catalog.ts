/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { SchemaReference } from "./types.js";

export type OfferCatalogInput = {
  name: string;
  id?: string | null;
  items: Array<{
    name: string;
    url?: string | null;
    itemOffered?: SchemaReference | null;
  }>;
};

export function buildOfferCatalogSchema(input: OfferCatalogInput) {
  return {
    "@type": "OfferCatalog",
    ...(input.id && { "@id": input.id }),
    name: input.name,
    itemListElement: input.items.map((item) => ({
      "@type": "Offer",
      name: item.name,
      ...(item.url && { url: item.url }),
      ...(item.itemOffered && { itemOffered: item.itemOffered }),
    })),
  };
}
