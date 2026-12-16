/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import {
  buildEducationalInstitution,
  buildEducationalOrganization,
  educationalInstitutionTypes,
  JsonLd,
} from "../index.js";

it.each(educationalInstitutionTypes)(
  "builds %s with inherited properties",
  (type) => {
    expect(
      buildEducationalInstitution(type, {
        name: "Escola",
        openingHours: "Mo-Fr 08:00-17:00",
        alumni: { "@id": "https://example.com/#aluno" },
      }),
    ).toEqual({
      "@type": type,
      name: "Escola",
      openingHours: "Mo-Fr 08:00-17:00",
      alumni: { "@id": "https://example.com/#aluno" },
    });
  },
);

it("rejects unsupported institution types", () => {
  expect(() => buildEducationalInstitution("Hospital" as never, {})).toThrow(
    TypeError,
  );
});

it("preserves alumni references and opening hours", () => {
  const node = buildEducationalOrganization({
    name: "Escola",
    alumni: [{ "@id": "https://example.com/#aluno" }],
    openingHours: ["Mo-Fr 08:00-17:00", "Sa 08:00-12:00"],
  });
  expect(JSON.parse(JsonLd(node))).toEqual({
    "@type": "EducationalOrganization",
    name: "Escola",
    alumni: [{ "@id": "https://example.com/#aluno" }],
    openingHours: ["Mo-Fr 08:00-17:00", "Sa 08:00-12:00"],
  });
});
