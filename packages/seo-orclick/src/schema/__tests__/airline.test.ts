/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import { buildAirline, JsonLd } from "../index.js";

it("preserves airline properties and boarding policy in JSON-LD", () => {
  const node = buildAirline({
    "@id": "https://example.com/#airline",
    name: "Airline",
    iataCode: "XX",
    boardingPolicy: "https://schema.org/ZoneBoardingPolicy",
  });
  expect(JSON.parse(JsonLd(node))).toEqual({
    "@type": "Airline",
    "@id": "https://example.com/#airline",
    name: "Airline",
    iataCode: "XX",
    boardingPolicy: "https://schema.org/ZoneBoardingPolicy",
  });
});
