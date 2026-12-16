/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export const medicalOrganizationTypes = [
  "MedicalOrganization",
  "Dentist",
  "DiagnosticLab",
  "Hospital",
  "MedicalClinic",
  "Pharmacy",
  "Physician",
  "VeterinaryCare",
] as const;

export type MedicalOrganizationType = (typeof medicalOrganizationTypes)[number];
export type MedicalOrganizationNode<T extends MedicalOrganizationType> =
  OrganizationNode<T>;
export type MedicalOrganizationInput<T extends MedicalOrganizationType> = Omit<
  MedicalOrganizationNode<T>,
  "@type"
>;

/** Create a medical organization or a supported subtype. */
export function buildMedicalOrganization<T extends MedicalOrganizationType>(
  type: T,
  props: MedicalOrganizationInput<T>,
): MedicalOrganizationNode<T> {
  if (!(medicalOrganizationTypes as readonly string[]).includes(type)) {
    throw new TypeError(`Unsupported medical organization type: ${type}`);
  }
  return buildOrganization(type, props);
}
