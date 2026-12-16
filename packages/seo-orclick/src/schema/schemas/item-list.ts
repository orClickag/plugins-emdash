/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export type ItemListInput = {
  name?: string | null;
  id?: string | null;
  items: Array<{ name: string; url: string }>;
};

export function buildItemListSchema(input: ItemListInput) {
  return {
    "@type": "ItemList",
    ...(input.id && { "@id": input.id }),
    ...(input.name && { name: input.name }),
    itemListElement: input.items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
