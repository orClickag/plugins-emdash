/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import { buildPerformingGroup, JsonLd, schemaGraph } from "../index.js";

it("links an event actor to a performing group by ID", () => {
  const group = buildPerformingGroup({
    "@id": "https://example.com/#group",
    name: "Grupo",
  });
  const graph = schemaGraph([
    group,
    {
      "@type": "Event",
      name: "Apresentação",
      actor: { "@id": "https://example.com/#group" },
    },
  ]);
  expect(JSON.parse(JsonLd(graph))["@graph"]).toEqual([
    {
      "@type": "PerformingGroup",
      "@id": "https://example.com/#group",
      name: "Grupo",
    },
    {
      "@type": "Event",
      name: "Apresentação",
      actor: { "@id": "https://example.com/#group" },
    },
  ]);
});
