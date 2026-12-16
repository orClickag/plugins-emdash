/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import { buildProject, JsonLd, projectTypes } from "../index.js";

it.each(projectTypes)("preserves Thing properties for %s", (type) => {
  const node = buildProject(type, {
    "@id": "https://example.com/#project",
    name: "Projeto",
    additionalType: "https://example.com/types/research",
    alternateName: "Nome alternativo",
    disambiguatingDescription: "Descrição",
    owner: { "@id": "https://example.com/#owner" },
    subjectOf: { "@id": "https://example.com/#article" },
    url: "https://example.com/project",
  });
  expect(JSON.parse(JsonLd(node))).toMatchObject({
    "@type": type,
    "@id": "https://example.com/#project",
    owner: { "@id": "https://example.com/#owner" },
    subjectOf: { "@id": "https://example.com/#article" },
  });
});

it("rejects unsupported project types", () => {
  expect(() => buildProject("Hospital" as never, {})).toThrow(TypeError);
});
