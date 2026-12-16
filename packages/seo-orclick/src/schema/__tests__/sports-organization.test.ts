/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import { buildSportsOrganization, buildSportsTeam, JsonLd } from "../index.js";

it("preserves sport and organization references in JSON-LD", () => {
  const node = buildSportsOrganization({
    name: "Clube",
    sport: "Futebol",
    parentOrganization: { "@id": "https://example.com/#organization" },
  });
  expect(JSON.parse(JsonLd(node))).toEqual({
    "@type": "SportsOrganization",
    name: "Clube",
    sport: "Futebol",
    parentOrganization: { "@id": "https://example.com/#organization" },
  });
});

it("preserves sports team properties and references", () => {
  expect(
    buildSportsTeam({
      name: "Equipe",
      sport: "Futebol",
      memberOf: { "@id": "https://example.com/#league" },
    }),
  ).toMatchObject({
    "@type": "SportsTeam",
    name: "Equipe",
    sport: "Futebol",
    memberOf: { "@id": "https://example.com/#league" },
  });
});
