/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// Tina currently has no author collection. This accepts author data when one is added.
export function authorSchema(author: {
  name: string;
  url?: string | null;
  image?: string | null;
  description?: string | null;
}) {
  return {
    "@type": "Person",
    name: author.name,
    ...(author.url && { url: author.url }),
    ...(author.image && { image: author.image }),
    ...(author.description && { description: author.description }),
  };
}
