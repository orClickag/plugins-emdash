/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export const localBusinessTypes = [
  "LocalBusiness",
  "AnimalShelter",
  "ArchiveOrganization",
  "AutomotiveBusiness",
  "ChildCare",
  "Dentist",
  "DryCleaningOrLaundry",
  "EmergencyService",
  "EmploymentAgency",
  "EntertainmentBusiness",
  "FinancialService",
  "FoodEstablishment",
  "GovernmentOffice",
  "HealthAndBeautyBusiness",
  "HomeAndConstructionBusiness",
  "InternetCafe",
  "LegalService",
  "Library",
  "LodgingBusiness",
  "MedicalBusiness",
  "ProfessionalService",
  "RadioStation",
  "RealEstateAgent",
  "RecyclingCenter",
  "SelfStorage",
  "ShoppingCenter",
  "SportsActivityLocation",
  "Store",
  "TelevisionStation",
  "TouristInformationCenter",
  "TravelAgency",
] as const;

export type LocalBusinessType = (typeof localBusinessTypes)[number];
export type LocalBusinessNode<T extends LocalBusinessType> =
  OrganizationNode<T>;
export type LocalBusinessInput<T extends LocalBusinessType> = Omit<
  LocalBusinessNode<T>,
  "@type"
>;

/** Create a local business or one of its listed Schema.org subtypes. */
export function buildLocalBusiness<T extends LocalBusinessType>(
  type: T,
  props: LocalBusinessInput<T>,
): LocalBusinessNode<T> {
  if (!(localBusinessTypes as readonly string[]).includes(type)) {
    throw new TypeError(`Unsupported local business type: ${type}`);
  }
  return buildOrganization(type, props);
}
