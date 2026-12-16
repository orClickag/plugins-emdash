/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { LocalBusinessInput } from "./types.js";
import { buildLocalBusinessSchema } from "./local-business.js";

export function buildNursingHomeSchema(input: LocalBusinessInput) {
  return buildLocalBusinessSchema(input, "NursingHome");
}
