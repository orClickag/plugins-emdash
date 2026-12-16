/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  buildOrganization,
  type OrganizationNode,
} from "./organization-types.js";

export const onlineBusinessTypes = ["OnlineBusiness", "OnlineStore"] as const;
export type OnlineBusinessType = (typeof onlineBusinessTypes)[number];
export type OnlineBusinessNode<T extends OnlineBusinessType> =
  OrganizationNode<T>;
export type OnlineBusinessInput<T extends OnlineBusinessType> = Omit<
  OnlineBusinessNode<T>,
  "@type"
>;

/** Create an online business or online store. */
export function buildOnlineBusiness<T extends OnlineBusinessType>(
  type: T,
  props: OnlineBusinessInput<T>,
): OnlineBusinessNode<T> {
  if (!(onlineBusinessTypes as readonly string[]).includes(type)) {
    throw new TypeError(`Unsupported online business type: ${type}`);
  }
  return buildOrganization(type, props);
}
