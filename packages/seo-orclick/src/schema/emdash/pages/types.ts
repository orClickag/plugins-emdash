/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

// Class hierarchy from https://schema.org/WebPage
export const webPageTypes = [
  "WebPage",
  "AboutPage",
  "CheckoutPage",
  "CollectionPage",
  "ContactPage",
  "FAQPage",
  "ImageGallery",
  "ItemPage",
  "MediaGallery",
  "MedicalWebPage",
  "ProfilePage",
  "QAPage",
  "RealEstateListing",
  "SearchResultsPage",
  "VideoGallery",
] as const;

export function resolveWebPageType(value?: string | null) {
  switch (value) {
    case "about":
      return "AboutPage";
    case "contact":
      return "ContactPage";
    case "collection":
      return "CollectionPage";
    default:
      return webPageTypes.find((type) => type === value) ?? "WebPage";
  }
}
