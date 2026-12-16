/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type {
  Certification,
  Organization,
  Person,
  PostalAddress as SchemaPostalAddress,
} from "schema-dts";
import type { ContactPoint, ImageObject, ThingBase } from "../types.js";
import type { PostalAddress } from "../place.js";

type Reference = { "@id": string };
type Values<T> = T | readonly T[];

/** Properties added to Schema.org since the schema-dts version used by this package. */
export interface OrganizationAdditionalProperties {
  authorizedRepresentative?: Values<Organization | Person | Reference>;
  companyRegistration?: Values<Certification | Reference>;
  hasGS1DigitalLink?: Values<string>;
  hasShippingService?: Values<
    | {
        "@type": "ShippingService";
        "@id"?: string;
        name?: string;
        url?: string;
      }
    | Reference
  >;
  isicV4?: Values<string>;
  iso6523Code?: Values<string>;
  legalAddress?: Values<SchemaPostalAddress | Reference>;
  legalRepresentative?: Values<Person | Reference>;
  owner?: Values<Organization | Person | Reference>;
}

type SchemaOrganization = Extract<Organization, { "@type": "Organization" }> &
  OrganizationAdditionalProperties;

/** Fields supported by the original Organization builder. */
interface LegacyOrganization extends ThingBase {
  "@type": "Organization";
  logo?: string | ImageObject;
  contactPoint?: ContactPoint | ContactPoint[];
  address?: PostalAddress;
  foundingDate?: string;
  numberOfEmployees?: number;
  areaServed?: string | string[];
  foundingLocation?: PostalAddress | string;
  knowsAbout?: string | string[];
  legalName?: string;
  parentOrganization?: OrganizationSchema;
}

// Preserve existing inputs while also accepting Schema.org values on shared fields.
type CombinedLegacy = {
  [K in keyof LegacyOrganization]: K extends keyof SchemaOrganization
    ? LegacyOrganization[K] | SchemaOrganization[K]
    : LegacyOrganization[K];
};

export type OrganizationSchema = CombinedLegacy &
  Omit<SchemaOrganization, keyof LegacyOrganization>;
