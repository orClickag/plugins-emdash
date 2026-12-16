/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export type CorporationNode = OrganizationNode<"Corporation">;
export type CorporationInput = Omit<CorporationNode, "@type">;

/** Create a corporation node; tickerSymbol identifies its traded instrument. */
export function buildCorporation(props: CorporationInput): CorporationNode {
  return buildOrganization("Corporation", props);
}
