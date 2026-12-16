/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export type ImageInput = {
  url: string;
  name?: string | null;
  caption?: string | null;
  width?: number | null;
  height?: number | null;
};
export function buildImageSchema(input: ImageInput) {
  return {
    "@type": "ImageObject",
    contentUrl: input.url,
    ...(input.name && { name: input.name }),
    ...(input.caption && { caption: input.caption }),
    ...(input.width != null && { width: input.width }),
    ...(input.height != null && { height: input.height }),
  };
}
