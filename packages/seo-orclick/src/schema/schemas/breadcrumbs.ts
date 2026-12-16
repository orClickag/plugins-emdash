/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export function buildBreadcrumbSchema(
  slug: string | null | undefined,
  websiteUrl: string,
  names: string[] = [],
) {
  const base = websiteUrl.replace(/\/+$/, "");
  const segments = (slug ?? "").split("/").filter(Boolean);
  const pageUrl = segments.length
    ? `${base}/${segments.join("/")}`
    : `${base}/`;

  return {
    "@type": "BreadcrumbList",
    "@id": `${pageUrl}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: names[0] || "Home",
        item: `${base}/`,
      },
      ...segments.map((segment, index) => ({
        "@type": "ListItem",
        position: index + 2,
        name:
          names[index + 1] ||
          segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " "),
        item: `${base}/${segments.slice(0, index + 1).join("/")}`,
      })),
    ],
  };
}
