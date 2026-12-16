/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { SchemaReference } from "./types.js";
export type BlogInput = {
  name: string;
  url: string;
  description?: string | null;
  publisher?: SchemaReference | null;
  inLanguage?: string | null;
};
export function buildBlogSchema(input: BlogInput) {
  return {
    "@type": "Blog",
    "@id": `${input.url.replace(/\/$/, "")}#blog`,
    name: input.name,
    url: input.url,
    ...(input.description && { description: input.description }),
    ...(input.publisher && { publisher: input.publisher }),
    ...(input.inLanguage && { inLanguage: input.inLanguage }),
  };
}
