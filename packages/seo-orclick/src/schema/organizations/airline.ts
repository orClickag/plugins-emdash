/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export type AirlineNode = OrganizationNode<"Airline">;
export type AirlineInput = Omit<AirlineNode, "@type">;

/** Create an airline node with Schema.org boarding policy and IATA properties. */
export function buildAirline(props: AirlineInput): AirlineNode {
  return buildOrganization("Airline", props);
}
