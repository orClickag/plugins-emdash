/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { buildWebPageSchema, type WebPageInput } from "./page.js";
export function buildCollectionPageSchema(input: WebPageInput) {
  return { ...buildWebPageSchema(input), "@type": "CollectionPage" };
}
