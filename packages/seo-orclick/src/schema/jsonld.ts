/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

/** Serialize JSON-LD safely for inclusion in an HTML script element.
 * Unicode escapes preserve the original values when JSON is parsed.
 */
export function JsonLd(item: object, space?: string | number): string {
  return JSON.stringify(item, null, space)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
