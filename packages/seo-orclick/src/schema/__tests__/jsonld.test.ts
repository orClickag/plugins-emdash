/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { describe, expect, it } from "vitest";
import { JsonLd, schemaGraph, toJsonLdString } from "../index.js";

describe("script-safe JSON-LD", () => {
  it("preserves values while preventing script termination", () => {
    const name = "</script><script>&\u2028\u2029";
    const graph = schemaGraph([{ "@type": "Organization", name }]);
    for (const json of [
      JsonLd(graph),
      toJsonLdString(graph),
      toJsonLdString(graph, true),
    ]) {
      expect(json).not.toContain("</script>");
      expect(JSON.parse(json)["@graph"][0].name).toBe(name);
    }
  });
});
