/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export type EducationalOrganizationNode =
  OrganizationNode<"EducationalOrganization">;
export type EducationalOrganizationInput = Omit<
  EducationalOrganizationNode,
  "@type"
>;

/** Create an educational organization with its alumni and opening hours. */
export function buildEducationalOrganization(
  props: EducationalOrganizationInput,
): EducationalOrganizationNode {
  return buildOrganization("EducationalOrganization", props);
}

export const educationalInstitutionTypes = [
  "CollegeOrUniversity",
  "ElementarySchool",
  "HighSchool",
  "MiddleSchool",
  "Preschool",
  "School",
] as const;
export type EducationalInstitutionType =
  (typeof educationalInstitutionTypes)[number];
export type EducationalInstitutionNode<T extends EducationalInstitutionType> =
  OrganizationNode<T>;
export type EducationalInstitutionInput<T extends EducationalInstitutionType> =
  Omit<EducationalInstitutionNode<T>, "@type">;

/** Create a more specific educational institution node. */
export function buildEducationalInstitution<
  T extends EducationalInstitutionType,
>(
  type: T,
  props: EducationalInstitutionInput<T>,
): EducationalInstitutionNode<T> {
  if (!(educationalInstitutionTypes as readonly string[]).includes(type)) {
    throw new TypeError(`Unsupported educational institution type: ${type}`);
  }
  return buildOrganization(type, props);
}
