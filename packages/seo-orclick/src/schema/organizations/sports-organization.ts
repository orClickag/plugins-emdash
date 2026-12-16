/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export type SportsOrganizationNode = OrganizationNode<"SportsOrganization">;
export type SportsOrganizationInput = Omit<SportsOrganizationNode, "@type">;

/** Create a sports organization with its sport and inherited organization properties. */
export function buildSportsOrganization(
  props: SportsOrganizationInput,
): SportsOrganizationNode {
  return buildOrganization("SportsOrganization", props);
}

export type SportsTeamNode = OrganizationNode<"SportsTeam">;
export type SportsTeamInput = Omit<SportsTeamNode, "@type">;

/** Create a sports team, a more specific sports organization. */
export function buildSportsTeam(props: SportsTeamInput): SportsTeamNode {
  return buildOrganization("SportsTeam", props);
}
