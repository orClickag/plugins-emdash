import type { Block, FormBlock, FormField } from "@emdash-cms/blocks";
import type { PluginContext } from "emdash/plugin";
import type { Check } from "../analysis/analyzer.js";
import { messages, type Language } from "../core/i18n.js";
import { articleTypes, branchOrganizationTypes, globalOrganizationTypes, webPageTypes } from "../schema/emdash/index.js";
import { defaultLimits, organizationFields, type Limits, type Settings } from "../core/settings.js";
import { extractSocialProfiles, socialProfileKeys } from "../core/social.js";
import type { EntrySchema } from "../metadata/metadata.js";

export type Messages = (typeof messages)[Language];

export function checksBlocks(checks: readonly Check[], t: Messages, limits: Limits): Block[] {
  const hints = {
    titleCheck: `${t.recommendedRange} ${limits.titleMin}–${limits.titleMax} ${t.characters}.`,
    description: `${t.recommendedRange} ${limits.descriptionMin}–${limits.descriptionMax} ${t.characters}.`,
    content: `${t.wordsMin}: ${limits.wordsMin}`, headings: t.headingsHint, hierarchy: t.hierarchyHint,
    images: t.imagesHint, link: t.linksHint, slug: `${t.slugHint} ${t.slugMax}: ${limits.slugMax}`,
    indexing: t.indexingHint, keywordTitle: t.keywordTitleHint,
    keywordDescription: t.keywordDescriptionHint, keywordContent: t.keywordContentHint,
  };
  const alerts: Block[] = checks.filter(check => !check.passed).map(({ id, detail }) => ({
    type: "banner",
    variant: "alert",
    title: `${t[id]} · ${detail}`,
    description: hints[id],
  }));
  const passed = checks.filter(check => check.passed);
  if (passed.length) {
    alerts.push({
      type: "accordion",
      label: `${t.passedChecks} (${passed.length}/${checks.length})`,
      default_open: false,
      blocks: passed.map(({ id, detail }) => ({
        type: "section",
        text: `✓ ${t[id]} · ${detail}`,
      })),
    });
  }
  return alerts;
}

export function select(action_id: string, label: string, initial_value: string, options: string[]): FormField {
  return { type: "select", action_id, label, initial_value, options: options.map((value) => ({ label: value, value })) };
}

export function schemaForm(collection: string, schema: EntrySchema | null | undefined, t: Messages, keyword: string, metaKeywords: string, settings: Settings): Block {
  return {
    type: "form", block_id: "entry_schema",
    fields: [
      { type: "text_input", action_id: "keyword", label: t.keywordLabel, initial_value: keyword },
      { type: "text_input", action_id: "metaKeywords", label: t.metaKeywordsLabel, initial_value: metaKeywords },
      ...(collection === "posts" ? [{ type: "select" as const, action_id: "articleType", label: t.articleType, initial_value: schema?.articleType || "auto", options: [
        { label: t.defaultChoice, value: "auto" }, { label: t.disableArticle, value: "none" },
        ...articleTypes.map((value) => ({ label: value, value })),
      ] }] : [select("pageType", t.pageType, schema?.pageType || "WebPage", [...webPageTypes])]),
      ...(!settings.singleLocation && (settings.branches.length || schema?.branchId) ? [{
        type: "select" as const, action_id: "branchId", label: t.pageBranch,
        initial_value: schema?.branchId ?? "all",
        options: [{ label: t.allBranches, value: "all" }, ...settings.branches.map((branch) => ({ label: branch.name, value: branch.id })),
          ...(schema?.branchId && !settings.branches.some((branch) => branch.id === schema.branchId) ? [{ label: t.removedBranch, value: schema.branchId }] : [])],
      }] : []),
      { type: "toggle", action_id: "faqEnabled", label: t.faqEnabled, initial_value: schema?.faqEnabled !== false },
    ],
    submit: { action_id: "save_schema", label: t.saveRecheck },
  };
}

export const cronName = "daily-seo-audit";
export async function syncSchedule(ctx: PluginContext, settings: Settings) {
  if (!ctx.cron) return;
  if (settings.dailyAudit) await ctx.cron.schedule(cronName, { schedule: "0 3 * * *" });
  else if ((await ctx.cron.list()).some((task) => task.name === cronName)) await ctx.cron.cancel(cronName);
}


const socialHintKeys = {
  socialTwitter: "socialTwitterHint",
  socialGitHub: "socialGitHubHint",
  socialFacebook: "socialFacebookHint",
  socialInstagram: "socialInstagramHint",
  socialLinkedIn: "socialLinkedInHint",
  socialYouTube: "socialYouTubeHint",
} as const;

export function socialProfileFields(sameAs: string, t: Messages, overrideValues?: Record<string, unknown>): FormField[] {
  const extracted = extractSocialProfiles(sameAs);
  const fields: FormField[] = socialProfileKeys.map((key) => ({
    type: "text_input",
    action_id: key,
    label: t[key],
    placeholder: t[socialHintKeys[key]],
    initial_value: typeof overrideValues?.[key] === "string" ? overrideValues[key] : extracted[key],
  }));
  fields.push({
    type: "text_input",
    action_id: "otherSameAs",
    label: t.otherSameAs,
    placeholder: t.otherSameAsHint,
    initial_value: typeof overrideValues?.otherSameAs === "string" ? overrideValues.otherSameAs : extracted.otherSameAs,
    multiline: true,
  });
  return fields;
}

export function socialProfilesForm(
  sameAs: string,
  t: Messages,
  blockId: string,
  overrideValues?: Record<string, unknown>,
): FormBlock {
  return {
    type: "form",
    block_id: blockId,
    fields: socialProfileFields(sameAs, t, overrideValues),
    submit: { action_id: "save_social_profiles", label: t.socialSave },
  };
}
export function organizationForm(values: Record<string, unknown>, t: Messages, branchFormId?: string): FormBlock {
  const types = branchFormId ? branchOrganizationTypes : globalOrganizationTypes;
  const type = typeof values.organizationType === "string" && types.includes(values.organizationType)
    ? values.organizationType : types[0];
  const fields: FormField[] = [];
  function toggle(key: "schemaEnabled" | "websiteEnabled" | "breadcrumbsEnabled" | "faqEnabled") {
    fields.push({ type: "toggle", action_id: key, label: t[key], initial_value: values[key] === true });
  }
  if (!branchFormId) toggle("schemaEnabled");
  fields.push(select("organizationType", t.organizationType, type, types));
  for (const key of organizationFields) {
    const value = values[key];
    if (key === "sameAs") {
      fields.push(...socialProfileFields(typeof value === "string" ? value : "", t, values));
      continue;
    }
    fields.push({ type: "text_input", action_id: key, label: branchFormId && key === "name" ? t.branchName : t[key],
      initial_value: typeof value === "string" ? value.slice(0, 500) : "",
    });
  }
  if (!branchFormId) {
    function text(key: "searchTemplate" | "homeLabel" | "titleTemplate" | "ogSiteName" | "twitterSite" | "defaultRobots") {
      const value = values[key];
      fields.push({ type: "text_input", action_id: key, label: t[key], initial_value: typeof value === "string" ? value : "" });
    }
    toggle("websiteEnabled");
    text("searchTemplate");
    toggle("breadcrumbsEnabled");
    text("homeLabel");
    toggle("faqEnabled");
    text("titleTemplate");
    text("ogSiteName");
    fields.push(
    { type: "select", action_id: "twitterCard", label: t.twitterCard, initial_value: typeof values.twitterCard === "string" && values.twitterCard || "auto", options: [
      { label: t.defaultChoice, value: "auto" }, { label: "summary", value: "summary" }, { label: "summary_large_image", value: "summary_large_image" },
    ] },
    );
    text("twitterSite");
    text("defaultRobots");
  }
  return { type: "form", block_id: branchFormId ?? "orclick_schema", fields,
    submit: { action_id: branchFormId ? "save_branch" : "save_schema_settings", label: branchFormId ? t.branchSave : t.saveSchema },
  };
}

export function settingsBlocks(settings: Settings, t: Messages, feedback?: string): Block[] {
  const textFields = ["collections", "gtmId", "rybbitSiteId", "rybbitUrl"] as const;
  const fields: FormField[] = [
    { type: "toggle", action_id: "dailyAudit", label: t.dailyAudit, initial_value: settings.dailyAudit },
    ...[...Object.keys(defaultLimits) as Array<keyof Limits>, "publishMinimum" as const].map((key) => ({
      type: "number_input" as const, action_id: key, label: t[key], min: key === "publishMinimum" ? 0 : 1, max: key === "publishMinimum" ? 100 : 5000, initial_value: settings[key],
    })),
    ...textFields.map((key) => ({ type: "text_input" as const, action_id: key, label: t[key], initial_value: settings[key] })),
  ];
  return [
    { type: "header", text: t.settings },
    ...(feedback ? [{ type: "section" as const, text: feedback }] : []),
    {
      type: "form", block_id: "orclick_settings", fields,
      submit: { action_id: "save_settings", label: t.save },
    },
  ];
}
