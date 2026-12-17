import type { PluginContext } from "emdash/plugin";
import { branchOrganizationTypes, globalOrganizationTypes } from "../schema/emdash/index.js";
import { normalizeContactsList, type ContactEntry } from "./contacts.js";
import { mergeSocialProfiles } from "./social.js";
import { httpUrl } from "./urls.js";

export const defaultLimits = {
  titleMin: 25, titleMax: 60, descriptionMin: 70, descriptionMax: 160,
  wordsMin: 300, slugMax: 75,
};

export type Limits = typeof defaultLimits;
export const settingsKey = "orclick:settings";

export const organizationFields = [
  "name", "url", "logo", "email", "telephone", "streetAddress",
  "addressLocality", "addressRegion", "postalCode", "addressCountry", "sameAs",
] as const;

export type OrganizationDetails = Record<typeof organizationFields[number], string> & { organizationType: string; contacts?: ContactEntry[] };
export type Branch = OrganizationDetails & { id: string };

export const emptyOrganization: OrganizationDetails = {
  organizationType: "Organization", name: "", url: "", logo: "", email: "", telephone: "", streetAddress: "",
  addressLocality: "", addressRegion: "", postalCode: "", addressCountry: "", sameAs: "",
};

export type Settings = Limits & OrganizationDetails & {
  collections: string;
  singleLocation: boolean;
  branches: Branch[];
  schemaEnabled: boolean;
  searchTemplate: string;
  homeLabel: string;
  websiteEnabled: boolean;
  breadcrumbsEnabled: boolean;
  faqEnabled: boolean;
  dailyAudit: boolean;
  publishMinimum: number;
  titleTemplate: string;
  twitterCard: "" | "summary" | "summary_large_image";
  twitterSite: string;
  ogSiteName: string;
  defaultRobots: string;
  gtmId: string;
  rybbitSiteId: string;
  rybbitUrl: string;
};

export const defaults: Settings = {
  ...defaultLimits, ...emptyOrganization, collections: "", singleLocation: true, branches: [],
  searchTemplate: "", homeLabel: "", schemaEnabled: true, websiteEnabled: true, breadcrumbsEnabled: true, faqEnabled: true,
  dailyAudit: false, publishMinimum: 0, titleTemplate: "", twitterCard: "",
  twitterSite: "", ogSiteName: "", defaultRobots: "", gtmId: "", rybbitSiteId: "", rybbitUrl: "",
};

function normalizeOrganization(values: Record<string, unknown>, branch = false): OrganizationDetails | null {
  const details = { ...emptyOrganization };
  const mergedSameAs = mergeSocialProfiles(values);
  if (mergedSameAs === null) return null;
  for (const key of organizationFields) {
    if (key === "sameAs") {
      if (mergedSameAs.length > 4000) return null;
      details.sameAs = mergedSameAs.trim();
      continue;
    }
    const value = values[key] ?? "";
    if (typeof value !== "string" || value.length > 500) return null;
    details[key] = value.trim();
  }
  const type = values.organizationType ?? (branch ? "LocalBusiness" : "Organization");
  if (typeof type !== "string" || !(branch ? branchOrganizationTypes : globalOrganizationTypes).includes(type)) return null;
  let contacts: ContactEntry[] | undefined;
  if (values.contacts !== undefined) {
    const parsedContacts = normalizeContactsList(values.contacts);
    if (parsedContacts === null) return null;
    contacts = parsedContacts;
    const firstEmail = parsedContacts.find((c) => c.type === "email");
    const firstPhone = parsedContacts.find((c) => c.type === "telephone") ?? parsedContacts.find((c) => c.type === "whatsapp");
    details.email = firstEmail?.value ?? "";
    details.telephone = firstPhone?.value ?? "";
  }
  if ([details.url, details.logo, ...details.sameAs.split(/\s+/)].some((url) => url && !httpUrl(url))) return null;
  if (details.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) return null;
  if (branch && !details.name) return null;
  return { ...details, organizationType: type, ...(contacts && contacts.length > 0 ? { contacts } : {}) };
}

export function normalizeBranch(values: Record<string, unknown>): Branch | null {
  if (typeof values.id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(values.id)) return null;
  const details = normalizeOrganization(values, true);
  return details && { ...details, id: values.id };
}

export function normalizeSettings(values: Record<string, unknown>): Settings | null {
  const details = normalizeOrganization(values);
  if (!details) return null;
  const settings = { ...defaults, ...details };
  for (const key of Object.keys(defaultLimits) as Array<keyof Limits>) {
    const value = values[key] ?? defaults[key];
    if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 5000) return null;
    settings[key] = value;
  }
  if (settings.titleMin > settings.titleMax || settings.descriptionMin > settings.descriptionMax) return null;
  const textFields = ["collections", "homeLabel", "searchTemplate", "titleTemplate", "twitterSite", "ogSiteName", "defaultRobots", "gtmId", "rybbitSiteId", "rybbitUrl"] as const;
  for (const key of textFields) {
    const value = values[key] ?? "";
    if (typeof value !== "string" || value.length > 500) return null;
    settings[key] = value.trim();
  }
  for (const key of ["schemaEnabled", "websiteEnabled", "breadcrumbsEnabled", "faqEnabled", "dailyAudit", "singleLocation"] as const) {
    if (values[key] !== undefined && typeof values[key] !== "boolean") return null;
    if (typeof values[key] === "boolean") settings[key] = values[key];
  }
  if (values.branches !== undefined) {
    if (!Array.isArray(values.branches)) return null;
    const ids = new Set<string>();
    const branches: Branch[] = [];
    for (const value of values.branches) {
      if (!value || typeof value !== "object" || Array.isArray(value)) return null;
      const branch = normalizeBranch(value);
      if (!branch || ids.has(branch.id)) return null;
      ids.add(branch.id);
      branches.push(branch);
    }
    settings.branches = branches;
  }
  const minimum = values.publishMinimum ?? 0;
  if (typeof minimum !== "number" || !Number.isInteger(minimum) || minimum < 0 || minimum > 100) return null;
  settings.publishMinimum = minimum;
  if (settings.searchTemplate) {
    const target = httpUrl(settings.searchTemplate);
    if (!target || !target.search.includes("{search_term_string}") || settings.searchTemplate.split("{search_term_string}").length !== 2) return null;
  }
  const card = values.twitterCard === "auto" ? "" : values.twitterCard ?? "";
  if (card !== "" && card !== "summary" && card !== "summary_large_image") return null;
  settings.twitterCard = card;
  if (settings.twitterSite && !/^@[a-z0-9_]{1,15}$/i.test(settings.twitterSite)) return null;
  if (settings.gtmId && !/^GTM-[A-Z0-9]{5,}$/i.test(settings.gtmId)) return null;
  if (settings.rybbitSiteId.length > 200) return null;
  if (settings.rybbitUrl) {
    const url = httpUrl(settings.rybbitUrl);
    if (!url || url.search || url.hash) return null;
  }
  if (/[^\x20-\x7e]/.test(settings.defaultRobots)) return null;
  if (settings.collections && !settings.collections.split(/[\s,]+/).filter(Boolean).every((slug) => /^[a-z0-9_-]+$/.test(slug))) return null;
  return settings;
}

export async function getSettings(ctx: PluginContext): Promise<Settings> {
  const values = await ctx.settings.get<Record<string, unknown>>(settingsKey);
  return values ? normalizeSettings(values) ?? defaults : defaults;
}

export async function updateSettings(ctx: PluginContext, change: (current: Settings) => Settings | null) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const saved = await ctx.settings.getVersioned<Record<string, unknown>>(settingsKey);
    const previous = saved ? normalizeSettings(saved.value) ?? defaults : defaults;
    const settings = change(previous);
    if (!settings) return { status: "invalid" } as const;
    const write = await ctx.settings.compareAndSet(settingsKey, saved?.revision ?? null, settings);
    if (write.applied) return { status: "saved", previous, settings } as const;
  }
  return { status: "conflict" } as const;
}

export function includesCollection(settings: Settings, collection: string) {
  return !settings.collections || settings.collections.split(/[\s,]+/).includes(collection);
}
