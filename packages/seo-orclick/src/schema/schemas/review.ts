/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { SchemaReference } from "./types.js";

export type ReviewInput = {
  author: string;
  reviewBody: string;
  ratingValue: number;
  itemReviewed?: SchemaReference | null;
  datePublished?: string | null;
  bestRating?: number | null;
  worstRating?: number | null;
};

export function buildReviewSchema(input: ReviewInput) {
  return {
    "@type": "Review",
    author: { "@type": "Person", name: input.author },
    reviewBody: input.reviewBody,
    reviewRating: {
      "@type": "Rating",
      ratingValue: input.ratingValue,
      ...(input.bestRating != null && { bestRating: input.bestRating }),
      ...(input.worstRating != null && { worstRating: input.worstRating }),
    },
    ...(input.itemReviewed && { itemReviewed: input.itemReviewed }),
    ...(input.datePublished && { datePublished: input.datePublished }),
  };
}
