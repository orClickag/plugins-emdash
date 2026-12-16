/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

/** CMS-independent values shared by structured-data generators. */
export type SchemaReference = { "@id": string };
export type PostalAddressInput = {
  streetAddress?: string | null;
  addressLocality?: string | null;
  addressRegion?: string | null;
  postalCode?: string | null;
  addressCountry?: string | null;
};
export type LocalBusinessInput = {
  id: string;
  name: string;
  url: string;
  description?: string | null;
  telephone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  image?: string | null;
  address?: PostalAddressInput | null;
  socialProfiles?: ReadonlyArray<string | null> | null;
  parentOrganization?: SchemaReference | null;
};
