/**
 * Copyright (c) 2026-present Orcink Agencia, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import {
  organizationParents,
  propertiesByDomain,
  propertyRanges,
} from "./vocabulary.js";

export const globalOrganizationTypes = [
  "Organization",
  ...Object.keys(organizationParents).filter((type) => type !== "Organization"),
];

function isLocalBusiness(type: string): boolean {
  return type === "LocalBusiness" || (organizationParents[type]?.some(isLocalBusiness) ?? false);
}

export const branchOrganizationTypes = [
  "LocalBusiness",
  ...globalOrganizationTypes.filter((type) => type !== "LocalBusiness" && isLocalBusiness(type)),
];

export function globalOrganizationType(type?: string | null): string {
  return type && Object.hasOwn(organizationParents, type)
    ? type
    : "Organization";
}

// These properties have dedicated controls or come from the site's identity.
const dedicated = new Set([
  "name",
  "legalName",
  "description",
  "logo",
  "telephone",
  "email",
  "url",
  "foundingDate",
  "sameAs",
  "alternateName",
  "taxID",
  "address",
  "contactPoint",
]);

export function additionalOrganizationProperties(
  type?: string | null,
): string[] {
  const domains = new Set([globalOrganizationType(type)]);
  for (const domain of domains) {
    for (const parent of organizationParents[domain] ?? []) domains.add(parent);
    if (domain === "CivicStructure") domains.add("Place");
  }
  const properties = new Set<string>();
  for (const domain of domains) {
    for (const name of propertiesByDomain[domain] ?? []) {
      if (!dedicated.has(name)) properties.add(name);
    }
  }
  return [...properties].sort();
}

export function propertyValueTypes(name: string): readonly string[] {
  return Object.hasOwn(propertyRanges, name) ? propertyRanges[name] : [];
}

type Entry = { property?: string | null; value?: string | null };
export type OrganizationEntries = ReadonlyArray<Entry | null>;

// Keep identifiers with leading zeroes as text, and preserve booleans and numeric measurements.
function parseValue(value: string, property: string): unknown {
  const ranges = propertyRanges[property];
  const text = ranges.some((range) =>
    ["Text", "URL", "Date", "DateTime", "Time"].includes(range),
  );
  const numeric = ranges.some((range) =>
    ["Integer", "Number", "Float"].includes(range),
  );
  let parsed: unknown = value;
  if (value.startsWith("[") || value.startsWith("{") || value.startsWith('"')) {
    try {
      parsed = JSON.parse(value);
    } catch {
      throw new Error(`Confira o JSON informado para ${property}.`);
    }
  } else if (ranges.includes("Boolean") && /^(true|false)$/.test(value)) {
    parsed = value === "true";
  } else if (numeric && Number.isFinite(Number(value))) {
    parsed = Number(value);
  }

  function normalize(item: unknown): unknown {
    if (Array.isArray(item) && item.length) return item.map(normalize);
    if (typeof item === "string" && text && item.trim()) return item;
    if (typeof item === "boolean" && ranges.includes("Boolean")) return item;
    if (typeof item === "number" && numeric && Number.isFinite(item))
      return item;
    const acceptsEntity = ranges.some(
      (range) =>
        ![
          "Text",
          "URL",
          "Date",
          "DateTime",
          "Time",
          "Boolean",
          "Integer",
          "Number",
          "Float",
        ].includes(range),
    );
    if (acceptsEntity && typeof item === "string" && /^https?:\/\//i.test(item))
      return { "@id": item };
    if (
      acceptsEntity &&
      item &&
      typeof item === "object" &&
      ("@type" in item || "@id" in item)
    )
      return item;
    throw new Error(
      `Valor incompatível com ${property}. Tipos aceitos: ${ranges.join(", ")}.`,
    );
  }
  return normalize(parsed);
}

export function readOrganizationProperties(
  type: string | null | undefined,
  entries?: OrganizationEntries | null,
) {
  const allowed = new Set(additionalOrganizationProperties(type));
  const properties: Record<string, unknown> = {};
  let error: string | undefined;
  for (const entry of entries ?? []) {
    const property = entry?.property;
    const value = entry?.value?.trim();
    if (!property || !allowed.has(property)) {
      error ??=
        "Selecione uma propriedade disponível para o tipo de organização.";
    } else if (!value) {
      error ??= "Informe o valor da propriedade.";
    } else if (Object.hasOwn(properties, property)) {
      error ??= `Use uma lista JSON para informar vários valores de ${property}.`;
    } else {
      try {
        properties[property] = parseValue(value, property);
      } catch (cause) {
        error ??=
          cause instanceof Error
            ? cause.message
            : `Valor inválido para ${property}.`;
      }
    }
  }
  return { properties, error };
}
