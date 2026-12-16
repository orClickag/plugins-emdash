/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { MedicalBusiness, Organization } from "schema-dts";
import type { OrganizationAdditionalProperties } from "./organization.js";

/** Organization types supported by this builder. */
export const organizationTypes = [
  "Organization",
  "Airline",
  "Consortium",
  "Cooperative",
  "Corporation",
  "EducationalOrganization",
  "CollegeOrUniversity",
  "ElementarySchool",
  "HighSchool",
  "MiddleSchool",
  "Preschool",
  "School",
  "FundingScheme",
  "GovernmentOrganization",
  "LibrarySystem",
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
  "MedicalOrganization",
  "DiagnosticLab",
  "Hospital",
  "MedicalClinic",
  "Pharmacy",
  "Physician",
  "VeterinaryCare",
  "NGO",
  "NewsMediaOrganization",
  "OnlineBusiness",
  "OnlineStore",
  "PerformingGroup",
  "PoliticalParty",
  "Project",
  "FundingAgency",
  "ResearchProject",
  "ResearchOrganization",
  "SearchRescueOrganization",
  "SportsOrganization",
  "SportsTeam",
  "WorkersUnion",
] as const;

export type OrganizationType = (typeof organizationTypes)[number];
type BaseOrganization = Extract<Organization, { "@type": "Organization" }>;

// schema-dts 1.1 does not yet include Cooperative; it inherits Organization properties.
export type OrganizationNode<T extends OrganizationType> =
  (T extends "Cooperative"
    ? Omit<BaseOrganization, "@type"> & { "@type": "Cooperative" }
    : Extract<Organization, { "@type": T }>) &
    OrganizationAdditionalProperties;

/** Build a typed organization node without adding a JSON-LD context. */
export function buildOrganization<T extends OrganizationType>(
  type: T,
  props: Omit<OrganizationNode<T>, "@type">,
): OrganizationNode<T> {
  if (!(organizationTypes as readonly string[]).includes(type)) {
    throw new TypeError(`Unsupported organization type: ${type}`);
  }
  return { ...props, "@type": type } as OrganizationNode<T>;
}

type MedicalBusinessNode = Extract<
  MedicalBusiness,
  { "@type": "MedicalBusiness" }
>;

/** Construct a medical business with typed Schema.org properties and references. */
export function medicalBusiness(
  props: Omit<MedicalBusinessNode, "@type">,
): MedicalBusinessNode {
  return { ...props, "@type": "MedicalBusiness" };
}

export function medicalOrganization(
  props: Omit<OrganizationNode<"MedicalOrganization">, "@type">,
): OrganizationNode<"MedicalOrganization"> {
  return buildOrganization("MedicalOrganization", props);
}
