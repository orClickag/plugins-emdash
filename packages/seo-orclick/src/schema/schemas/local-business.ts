/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { LocalBusinessInput } from "./types.js";

export function buildLocalBusinessSchema(
  input: LocalBusinessInput,
  type: "LocalBusiness" | "NursingHome" = "LocalBusiness",
) {
  const address =
    input.address &&
    Object.fromEntries(
      Object.entries(input.address).filter(
        ([, value]) => value != null && value !== "",
      ),
    );
  const profiles = (input.socialProfiles ?? []).flatMap((value) => {
    if (!value) return [];
    try {
      const url = new URL(value.trim());
      return ["http:", "https:"].includes(url.protocol) ? [url.href] : [];
    } catch {
      return [];
    }
  });
  const whatsappDigits = input.whatsapp?.replace(/\D/g, "") ?? "";
  return {
    "@type": type,
    "@id": input.id,
    name: input.name,
    url: input.url,
    ...(input.description && { description: input.description }),
    ...(input.telephone && { telephone: input.telephone }),
    ...(input.whatsapp && {
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: input.whatsapp,
        ...(whatsappDigits.length >= 10 &&
          whatsappDigits.length <= 15 && {
            url: `https://wa.me/${whatsappDigits}`,
          }),
      },
    }),
    ...(input.email && { email: input.email }),
    ...(input.image && { image: new URL(input.image, input.url).href }),
    ...(address &&
      Object.keys(address).length > 0 && {
        address: { "@type": "PostalAddress", ...address },
      }),
    ...(profiles.length && { sameAs: profiles }),
    ...(input.parentOrganization && {
      parentOrganization: input.parentOrganization,
    }),
  };
}
