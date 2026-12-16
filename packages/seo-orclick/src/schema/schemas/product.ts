/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export type ProductInput = {
  name: string;
  url: string;
  description?: string | null;
  image?: string | null;
  brand?: string | null;
  price?: number | null;
  priceMin?: number | null;
  priceMax?: number | null;
  currency?: string | null;
  ratingValue?: number | null;
  reviewCount?: number | null;
};
export function buildProductSchema(product: ProductInput) {
  const hasRange = product.priceMin != null && product.priceMax != null;
  return {
    "@type": "Product",
    name: product.name,
    url: product.url,
    ...(product.description && { description: product.description }),
    ...(product.image && { image: product.image }),
    ...(product.brand && { brand: { "@type": "Brand", name: product.brand } }),
    ...(product.currency &&
      (product.price != null || hasRange) && {
        offers: hasRange
          ? {
              "@type": "AggregateOffer",
              url: product.url,
              priceCurrency: product.currency,
              lowPrice: product.priceMin,
              highPrice: product.priceMax,
            }
          : {
              "@type": "Offer",
              url: product.url,
              price: product.price,
              priceCurrency: product.currency,
            },
      }),
    ...(product.ratingValue != null &&
      product.reviewCount != null && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: product.ratingValue,
          reviewCount: product.reviewCount,
        },
      }),
  };
}
