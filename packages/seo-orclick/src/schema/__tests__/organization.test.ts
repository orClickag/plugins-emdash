/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { describe, expect, it } from "vitest";
import { buildOrganization, organizationTypes } from "../index.js";

describe("organization types", () => {
  it.each(organizationTypes)("builds %s with its ID and properties", (type) => {
    expect(
      buildOrganization(type, {
        "@id": "https://example.com/#org",
        name: "Example",
      }),
    ).toEqual({
      "@type": type,
      "@id": "https://example.com/#org",
      name: "Example",
    });
  });

  it("rejects unknown types passed at runtime", () => {
    expect(() =>
      Reflect.apply(buildOrganization, undefined, ["NursingHome", { name: "Example" }]),
    ).toThrow(TypeError);
  });

  it("preserves organization properties and references", () => {
    expect(
      buildOrganization("Organization", {
        name: "Example",
        iso6523Code: "0199:ABC",
        legalAddress: { "@type": "PostalAddress", addressLocality: "Curitiba" },
        authorizedRepresentative: { "@id": "https://example.com/#agent" },
      }),
    ).toMatchObject({
      iso6523Code: "0199:ABC",
      legalAddress: { addressLocality: "Curitiba" },
      authorizedRepresentative: { "@id": "https://example.com/#agent" },
    });
  });
});
