/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { describe, expect, it } from "vitest";
import { organizationTypes } from "../organizations/organization-types.js";
import {
  additionalOrganizationProperties,
  globalOrganizationType,
  globalOrganizationTypes,
  readOrganizationProperties,
} from "../emdash/index.js";
import { organizationNode } from "../../metadata/metadata.js";
import { defaults, normalizeSettings } from "../../core/settings.js";

describe("global organization settings", () => {
  it("includes every package type and inherits properties from all parents", () => {
    expect(globalOrganizationTypes).toEqual(
      expect.arrayContaining([
        ...organizationTypes,
        "Restaurant",
        "MovieTheater",
      ]),
    );
    expect(additionalOrganizationProperties("Hospital")).toEqual(
      expect.arrayContaining([
        "medicalSpecialty",
        "openingHours",
        "areaServed",
        "latitude",
      ]),
    );
    expect(additionalOrganizationProperties("Hospital")).not.toContain(
      "iataCode",
    );
    expect(globalOrganizationType("invalid")).toBe("Organization");
  });

  it("keeps the graph identity and emits typed organization data", () => {
    const node = organizationNode({
      ...defaults,
      name: "Clínica",
      organizationType: "MedicalClinic",
      url: "https://clinica.example",
      email: "oi@clinica.example",
      addressLocality: "Curitiba",
      sameAs: "https://social.example/clinica https://social.example/clinica",
    }, "https://site.example/");
    expect(node).toEqual({
      "@id": "https://site.example/#organization",
      "@type": "MedicalClinic",
      name: "Clínica",
      url: "https://clinica.example/",
      email: "oi@clinica.example",
      address: { "@type": "PostalAddress", addressLocality: "Curitiba" },
      contactPoint: { "@type": "ContactPoint", email: "oi@clinica.example" },
      sameAs: ["https://social.example/clinica"],
    });
    expect(organizationNode(defaults, "https://site.example/")).toBeNull();
    expect(normalizeSettings({ ...defaults, organizationType: "invalid" })).toBeNull();
    expect(normalizeSettings({ ...defaults, logo: "javascript:alert(1)" })).toBeNull();
    expect(normalizeSettings({ ...defaults, titleMin: 60, titleMax: 40 })).toBeNull();
    expect(normalizeSettings({ ...defaults, collections: "pages, posts", dailyAudit: true })).toMatchObject({ dailyAudit: true });
  });

  it("flags stale or malformed properties and preserves the remaining values", () => {
    const result = readOrganizationProperties("Airline", [
      { property: "isAcceptingNewPatients", value: "true" },
      { property: "founder", value: "{" },
      { property: "@type", value: "Corporation" },
      { property: "iataCode", value: "01" },
      { property: "founder", value: '[{"@type":"Person","name":"Ana"}]' },
    ]);
    expect(result.error).toBeTruthy();
    expect(result.properties).toEqual({
      iataCode: "01",
      founder: [{ "@type": "Person", name: "Ana" }],
    });
  });
});
