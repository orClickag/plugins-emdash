/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export type AggregateRatingInput = {
  ratingValue: number;
  reviewCount: number;
  bestRating?: number | null;
  worstRating?: number | null;
};

export function buildAggregateRatingSchema(input: AggregateRatingInput) {
  return {
    "@type": "AggregateRating",
    ratingValue: input.ratingValue,
    reviewCount: input.reviewCount,
    ...(input.bestRating != null && { bestRating: input.bestRating }),
    ...(input.worstRating != null && { worstRating: input.worstRating }),
  };
}
