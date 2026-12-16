/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import { buildCorporation, JsonLd } from "../index.js";

it("preserves the corporation ticker symbol and identity in JSON-LD", () => {
  const node = buildCorporation({
    "@id": "https://example.com/#corporation",
    name: "Example",
    tickerSymbol: "XNYS EXM",
  });
  expect(JSON.parse(JsonLd(node))).toEqual({
    "@type": "Corporation",
    "@id": "https://example.com/#corporation",
    name: "Example",
    tickerSymbol: "XNYS EXM",
  });
});
