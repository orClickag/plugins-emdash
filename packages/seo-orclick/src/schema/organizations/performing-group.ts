/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export type PerformingGroupNode = OrganizationNode<"PerformingGroup">;
export type PerformingGroupInput = Omit<PerformingGroupNode, "@type">;

/** Create a performing group node, suitable for use as an actor in an event or creative work. */
export function buildPerformingGroup(
  props: PerformingGroupInput,
): PerformingGroupNode {
  return buildOrganization("PerformingGroup", props);
}
