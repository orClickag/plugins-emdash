/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { Place } from "schema-dts";
import type {
  AggregateRatingSchema,
  JsonLdBase,
  ReviewSchema,
  ThingBase,
} from "./types.js";

/** Schema.org Place and its inherited properties, including references and arrays. */
export type PlaceSchema = Extract<Place, { "@type": "Place" }> & {
  /** GS1 Digital Link URLs associated with this place. */
  hasGS1DigitalLink?: string | readonly string[];
  /** International Standard Industrial Classification, revision 4. */
  isicV4?: string | readonly string[];
};

export interface PostalAddress extends JsonLdBase {
  "@type": "PostalAddress";
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
}

export interface OpeningHours extends JsonLdBase {
  "@type": "OpeningHoursSpecification";
  dayOfWeek: string | string[];
  opens: string;
  closes: string;
}

export interface GeoCoordinates extends JsonLdBase {
  "@type": "GeoCoordinates";
  latitude: number;
  longitude: number;
}

// Retain the existing LocalBusiness builder's fields while exposing other Place properties.
interface LocalBusinessFields extends ThingBase {
  "@type":
    "LocalBusiness" | "Restaurant" | "Store" | "MedicalBusiness" | string;
  address: PostalAddress;
  telephone?: string;
  openingHoursSpecification?: OpeningHours | OpeningHours[];
  geo?: GeoCoordinates;
  priceRange?: string;
  servesCuisine?: string | string[];
  menu?: string;
  hasMap?: string;
  aggregateRating?: AggregateRatingSchema;
  review?: ReviewSchema | ReviewSchema[];
}

export type LocalBusinessSchema = LocalBusinessFields &
  Omit<PlaceSchema, keyof LocalBusinessFields>;
