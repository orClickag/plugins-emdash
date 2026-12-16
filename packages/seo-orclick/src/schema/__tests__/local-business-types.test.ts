/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import { buildLocalBusiness, localBusinessTypes } from "../index.js";

it.each(localBusinessTypes)(
  "builds %s with inherited organization and place properties",
  (type) => {
    expect(
      buildLocalBusiness(type, {
        name: "Local",
        address: "Rua A",
        openingHours: "Mo-Fr 09:00-18:00",
        parentOrganization: { "@id": "https://example.com/#org" },
      }),
    ).toEqual({
      "@type": type,
      name: "Local",
      address: "Rua A",
      openingHours: "Mo-Fr 09:00-18:00",
      parentOrganization: { "@id": "https://example.com/#org" },
    });
  },
);

it("rejects types outside the supported local business list", () => {
  expect(() => buildLocalBusiness("NursingHome" as never, {})).toThrow(
    TypeError,
  );
});
