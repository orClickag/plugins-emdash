/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

export type ServiceInput = {
  id?: string | null;
  name: string;
  url: string;
  description?: string | null;
  image?: string | null;
  providerUrl?: string | null;
  price?: number | null;
  priceMin?: number | null;
  priceMax?: number | null;
  currency?: string | null;
  serviceType?: string | null;
  areaServed?: string | null;
  availableChannel?: {
    serviceUrl?: string | null;
    servicePhone?: string | null;
  } | null;
};
export function buildServiceSchema(service: ServiceInput) {
  const hasRange = service.priceMin != null && service.priceMax != null;
  return {
    "@type": "Service",
    name: service.name,
    url: service.url,
    ...(service.id && { "@id": service.id }),
    ...(service.serviceType && { serviceType: service.serviceType }),
    ...(service.areaServed && {
      areaServed: { "@type": "Place", name: service.areaServed },
    }),
    ...(service.availableChannel && {
      availableChannel: {
        "@type": "ServiceChannel",
        ...(service.availableChannel.serviceUrl && {
          serviceUrl: service.availableChannel.serviceUrl,
        }),
        ...(service.availableChannel.servicePhone && {
          servicePhone: {
            "@type": "ContactPoint",
            telephone: service.availableChannel.servicePhone,
          },
        }),
      },
    }),
    ...(service.description && { description: service.description }),
    ...(service.image && { image: service.image }),
    ...(service.providerUrl && { provider: { "@id": service.providerUrl } }),
    ...(service.currency &&
      (service.price != null || hasRange) && {
        offers: hasRange
          ? {
              "@type": "AggregateOffer",
              url: service.url,
              priceCurrency: service.currency,
              lowPrice: service.priceMin,
              highPrice: service.priceMax,
            }
          : {
              "@type": "Offer",
              url: service.url,
              price: service.price,
              priceCurrency: service.currency,
            },
      }),
  };
}
