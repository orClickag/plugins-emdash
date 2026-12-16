/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { expect, it } from "vitest";
import { buildOnlineBusiness, onlineBusinessTypes } from "../index.js";

it.each(onlineBusinessTypes)(
  "creates %s with inherited organization properties",
  (type) => {
    expect(
      buildOnlineBusiness(type, {
        name: "Loja",
        url: "https://example.com/",
        parentOrganization: { "@id": "https://example.com/#org" },
      }),
    ).toEqual({
      "@type": type,
      name: "Loja",
      url: "https://example.com/",
      parentOrganization: { "@id": "https://example.com/#org" },
    });
  },
);

it("rejects unsupported types", () => {
  expect(() => buildOnlineBusiness("Store" as never, {})).toThrow(TypeError);
});
