/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { describe, it, expect } from "vitest";
import { JsonLd } from "../jsonld.js";
import { article } from "../builders.js";

describe("script-safe JSON-LD serialization", () => {
  it("escapes </script> in schema fields", () => {
    const html = JsonLd(article({
      headline: "</script><img src=x onerror=alert(1)>",
      datePublished: "2026-01-01",
      author: { "@type": "Person", name: "A" },
    }));

    expect(html).not.toContain("</script>");
    expect(html).not.toContain("<");
    expect(html).toContain("\\u003c");
    // JSON still parses and preserves the original value
    expect(JSON.parse(html).headline).toBe(
      "</script><img src=x onerror=alert(1)>",
    );
  });
});
