/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import {
  medicalBusiness,
  medicalOrganization,
  validateSchema,
  validateLocalBusinessRichResult,
} from "../index.js";

it("preserves medical properties and entity references", () => {
  expect(
    medicalBusiness({
      name: "Clinic",
      telephone: "+5511999999999",
      parentOrganization: { "@id": "https://example.com/#org" },
    }),
  ).toMatchObject({
    "@type": "MedicalBusiness",
    parentOrganization: { "@id": "https://example.com/#org" },
  });
  expect(
    medicalOrganization({ name: "Care", url: "https://example.com/" })["@type"],
  ).toBe("MedicalOrganization");
});

it("recommends identification without applying local-business rich-result requirements", () => {
  const result = validateSchema(medicalBusiness({}));
  expect(result.valid).toBe(true);
  expect(result.issues.map((issue) => issue.field)).toEqual(["name", "url"]);
  expect(
    validateSchema(
      medicalOrganization({ name: "Care", url: "https://example.com/" }),
    ).issues,
  ).toEqual([]);
});

it("checks local business rich-result requirements only when requested", () => {
  const clinic = medicalBusiness({ name: "Clinic" });
  expect(validateSchema(clinic).valid).toBe(true);
  const result = validateLocalBusinessRichResult(clinic);
  expect(result.valid).toBe(false);
  expect(
    result.issues.some(
      (issue) => issue.field === "address" && issue.severity === "error",
    ),
  ).toBe(true);
  expect(
    validateLocalBusinessRichResult(
      medicalBusiness({
        name: "Clinic",
        address: { "@type": "PostalAddress", addressLocality: "São Paulo" },
      }),
    ).valid,
  ).toBe(true);
});
