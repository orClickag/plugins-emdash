/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import {
  buildMedicalOrganization,
  medicalOrganizationTypes,
} from "../index.js";

it.each(medicalOrganizationTypes)(
  "creates %s with inherited medical properties",
  (type) => {
    expect(
      buildMedicalOrganization(type, {
        name: "Clínica",
        medicalSpecialty: "https://schema.org/Geriatric",
        parentOrganization: { "@id": "https://example.com/#org" },
      }),
    ).toMatchObject({
      "@type": type,
      name: "Clínica",
      medicalSpecialty: "https://schema.org/Geriatric",
      parentOrganization: { "@id": "https://example.com/#org" },
    });
  },
);

it("rejects types outside the medical organization list", () => {
  expect(() => buildMedicalOrganization("NursingHome" as never, {})).toThrow(
    TypeError,
  );
});
