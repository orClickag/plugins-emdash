/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export const projectTypes = [
  "Project",
  "FundingAgency",
  "ResearchProject",
] as const;
export type ProjectType = (typeof projectTypes)[number];
export type ProjectNode<T extends ProjectType> = OrganizationNode<T>;
export type ProjectInput<T extends ProjectType> = Omit<ProjectNode<T>, "@type">;

/** Create a project or a supported project subtype. */
export function buildProject<T extends ProjectType>(
  type: T,
  props: ProjectInput<T>,
): ProjectNode<T> {
  if (!(projectTypes as readonly string[]).includes(type)) {
    throw new TypeError(`Unsupported project type: ${type}`);
  }
  return buildOrganization(type, props);
}
