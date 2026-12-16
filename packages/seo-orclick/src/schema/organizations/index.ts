/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export type { MedicalBusiness, MedicalOrganization } from "schema-dts";
export {
  buildOrganization,
  organizationTypes,
  medicalBusiness,
  medicalOrganization,
} from "./organization-types.js";
export type {
  OrganizationNode,
  OrganizationType,
} from "./organization-types.js";
export type { OrganizationAdditionalProperties } from "./organization.js";
export { buildAirline } from "./airline.js";
export type { AirlineInput, AirlineNode } from "./airline.js";
export { buildCorporation } from "./corporation.js";
export type { CorporationInput, CorporationNode } from "./corporation.js";
export {
  buildEducationalOrganization,
  buildEducationalInstitution,
  educationalInstitutionTypes,
} from "./educational-organization.js";
export type {
  EducationalOrganizationInput,
  EducationalOrganizationNode,
  EducationalInstitutionType,
  EducationalInstitutionInput,
  EducationalInstitutionNode,
} from "./educational-organization.js";
export { buildLocalBusiness, localBusinessTypes } from "./local-business.js";
export type {
  LocalBusinessType,
  LocalBusinessNode,
  LocalBusinessInput as LocalBusinessNodeInput,
} from "./local-business.js";
export {
  buildMedicalOrganization,
  medicalOrganizationTypes,
} from "./medical-organization.js";
export type {
  MedicalOrganizationType,
  MedicalOrganizationNode,
  MedicalOrganizationInput,
} from "./medical-organization.js";
export { buildOnlineBusiness, onlineBusinessTypes } from "./online-business.js";
export type {
  OnlineBusinessType,
  OnlineBusinessNode,
  OnlineBusinessInput,
} from "./online-business.js";
export { buildPerformingGroup } from "./performing-group.js";
export type {
  PerformingGroupInput,
  PerformingGroupNode,
} from "./performing-group.js";
export { buildProject, projectTypes } from "./project.js";
export type { ProjectType, ProjectNode, ProjectInput } from "./project.js";
export {
  buildSportsOrganization,
  buildSportsTeam,
} from "./sports-organization.js";
export type {
  SportsOrganizationInput,
  SportsOrganizationNode,
  SportsTeamInput,
  SportsTeamNode,
} from "./sports-organization.js";
