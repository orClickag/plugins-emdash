import type { Block, BlockResponse, EditorDraftSnapshot } from "@emdash-cms/blocks";
import type { ContentPolicyEvent, PluginContext, SandboxedPlugin } from "emdash/plugin";
import { z } from "zod";
import { checksBlocks, cronName, schemaForm, settingsBlocks, syncSchedule } from "./admin/admin.js";
import { analyze } from "./analysis/analyzer.js";
import { auditView } from "./admin/audit.js";
import { auditKey, runAudit, type AuditReport } from "./analysis/audit.js";
import { analyzeEntry, entryKey, savedEntry } from "./analysis/entries.js";
import { guideBlocks } from "./admin/guide.js";
import { language, messages } from "./core/i18n.js";
import { metadata, type EntrySchema } from "./metadata/metadata.js";
import { articleTypes, branchOrganizationTypes, globalOrganizationTypes, webPageTypes } from "./schema/emdash/index.js";
import { getSettings, includesCollection, normalizeBranch, normalizeSettings, updateSettings } from "./core/settings.js";
import { mergeSocialProfiles } from "./core/social.js";
import { structuredAction, structuredDataView } from "./admin/structured.js";

const object = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};

const singleInput = z.object({ collection: z.string().regex(/^[a-z0-9_-]+$/).max(80), id: z.string().regex(/^[a-zA-Z0-9_-]+$/).max(80) });
const emptyInput = z.object({});
const auditPermission = "content:edit_any" as const;

async function singleResult(input: unknown, ctx: PluginContext) {
  const parsed = singleInput.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "INVALID_ENTRY" };
  const { collection, id } = parsed.data;
  const settings = await getSettings(ctx);
  if (!includesCollection(settings, collection)) return { ok: false as const, error: "COLLECTION_DISABLED" };
  if (!(await ctx.schema?.listCollections())?.some((item) => item.slug === collection)) return { ok: false as const, error: "ENTRY_NOT_FOUND" };
  const entry = await ctx.content?.get(collection, id);
  const result = entry && await analyzeEntry(ctx, collection, entry, settings);
  return result ? { ok: true as const, result } : { ok: false as const, error: "ENTRY_NOT_FOUND" };
}

async function publicationPolicy(event: Pick<ContentPolicyEvent, "content" | "collection">, ctx: PluginContext) {
  const settings = await getSettings(ctx);
  if (!settings.publishMinimum || !includesCollection(settings, event.collection)) return;
  if (!(await ctx.schema?.listCollections())?.some((item) => item.slug === event.collection && item.hasSeo)) return;
  const { content } = event;
  const id = typeof content.id === "string" ? content.id : "";
  const entry = id ? await ctx.content?.get(event.collection, id) : null;
  const keyword = id ? await ctx.kv.get<string>(entryKey("keyword", event.collection, id)) : undefined;
  const data = object(content.data);
  const result = analyze(keyword == null ? data : { ...data, focus_keyword: keyword }, entry?.seo, typeof content.slug === "string" ? content.slug : null, settings, ctx.site.url);
  if (result.score < settings.publishMinimum) {
    const t = messages[language(typeof content.locale === "string" ? content.locale : null)];
    return { cancel: true as const, reason: `${t.publishBlocked} ${result.score} / ${settings.publishMinimum}` };
  }
}

async function runEditorPanel({
  collection,
  id,
  locale,
  input,
  ctx,
  preloadedRaw,
}: {
  collection: string;
  id: string;
  locale: "pt-BR" | "en";
  input: Record<string, unknown>;
  ctx: PluginContext;
  preloadedRaw?: Awaited<ReturnType<NonNullable<PluginContext["content"]>["get"]>>;
}): Promise<BlockResponse> {
  const t = messages[locale];
  const settings = await getSettings(ctx);
  if (!includesCollection(settings, collection)) return { blocks: [{ type: "section", text: t.disabledCollection }] };
  const raw = preloadedRaw ?? await ctx.content?.get(collection, id);
  const entry = raw && await savedEntry(ctx, collection, raw);
  if (!entry) return { blocks: [{ type: "section", text: t.insufficient }] };
  const keywordKey = entryKey("keyword", collection, id);
  const metaKeywordsKey = entryKey("meta-keywords", collection, id);
  const schemaKey = entryKey("schema", collection, id);
  const values = object(input.values);
  let [keyword, schema, metaKeywords] = await Promise.all([ctx.kv.get<string>(keywordKey), ctx.kv.get<EntrySchema>(schemaKey), ctx.kv.get<string>(metaKeywordsKey)]);
  let feedback = "";
  if (input.type === "form_submit" && input.action_id === "save_schema") {
    const { pageType, articleType, faqEnabled, branchId } = values;
    if (values.keyword !== undefined && (typeof values.keyword !== "string" || values.keyword.length > 200)) {
      feedback = t.keywordInvalid;
    } else if (values.metaKeywords !== undefined && (typeof values.metaKeywords !== "string" || values.metaKeywords.length > 500)) {
      feedback = t.metaKeywordsInvalid;
    } else if ((collection !== "posts" && (typeof pageType !== "string" || !webPageTypes.some((type) => type === pageType))) ||
        (collection === "posts" && (typeof articleType !== "string" || !(articleType === "auto" || articleType === "none" || articleTypes.some((type) => type === articleType)))) ||
        (faqEnabled !== undefined && typeof faqEnabled !== "boolean") ||
        (branchId !== undefined && (typeof branchId !== "string" || (branchId !== "all" && (settings.singleLocation || !settings.branches.some((branch) => branch.id === branchId)))))) {
      feedback = t.invalidSettings;
    } else {
      schema = { pageType: collection === "posts" ? schema?.pageType ?? "WebPage" : pageType as string,
        articleType: collection === "posts" ? articleType as string : schema?.articleType ?? "auto",
        ...(typeof branchId === "string" ? (branchId === "all" ? {} : { branchId }) : schema?.branchId ? { branchId: schema.branchId } : {}),
        faqEnabled: faqEnabled ?? schema?.faqEnabled ?? true };
      await ctx.kv.set(schemaKey, schema);
      if (typeof values.keyword === "string") {
        keyword = values.keyword.trim();
        await ctx.kv.set(keywordKey, keyword);
      }
      if (typeof values.metaKeywords === "string") {
        metaKeywords = values.metaKeywords.split(",").map((value) => value.trim()).filter(Boolean).join(", ");
        await ctx.kv.set(metaKeywordsKey, metaKeywords);
      }
      feedback = t.settingsSaved;
    }
  }
  const focusKeyword = keyword ?? (typeof entry.data.focus_keyword === "string" ? entry.data.focus_keyword : "");
  const draft = input.type === "block_action" && input.action_id === "analyze_draft" ? input.draft as EditorDraftSnapshot | undefined : undefined;
  const liveDraft = input.type === "block_action" && input.action_id === "analyze_live_draft" ? object(input.value) : undefined;
  const data = { ...entry.data, ...(draft?.fields ?? liveDraft ?? {}), focus_keyword: focusKeyword };
  const result = analyze(data, entry.seo, entry.slug, settings, ctx.site.url);
  const failed = result.checks.filter((check) => !check.passed);
  const errors = failed.filter(({ id: checkId, detail }) =>
    (["titleCheck", "description", "content"].includes(checkId) && detail === "0") ||
    (checkId === "link" && result.metrics.invalidLinks > 0) || (checkId === "slug" && !entry.slug)
  ).length;
  return { blocks: [
    { type: "meter", label: `${t.score} (${t[result.grade]})`, value: result.score, custom_value: `${result.score} / 100` },
    { type: "fields", fields: [
      { label: t.issues, value: `${errors} / ${failed.length - errors}` },
      { label: t.reading, value: `${result.metrics.readingMinutes} min` },
    ] },
    { type: "context", text: draft || liveDraft ? t.draftLoaded : t.saved },
    { type: "divider" },
    schemaForm(collection, schema, t, focusKeyword, metaKeywords ?? "", settings),
    ...(feedback ? [{ type: "section" as const, text: feedback }] : []),
    { type: "actions", elements: [{ type: "button", action_id: "analyze_draft", label: t.draftAnalyze }] },
    { type: "divider" },
    { type: "context", text: t.checkResults },
    ...checksBlocks(result.checks, t, settings),
    { type: "accordion", label: t.suggestedMetadata, default_open: true, blocks: [{
      type: "fields", fields: [
        { label: t.suggestedTitle, value: result.suggestions.title?.slice(0, 500) || "—" },
        { label: t.suggestedDescription, value: result.suggestions.description?.slice(0, 1000) || "—" },
      ],
    }] },
    { type: "accordion", label: `${t.aioTitle} (${Object.values(result.aio).filter(Boolean).length}/${Object.keys(result.aio).length})`, default_open: false,
      blocks: [{
        type: "code", language: "bash",
        code: (Object.keys(result.aio) as Array<keyof typeof result.aio>)
          .map((key) => `${result.aio[key] ? "[OK]" : "[!!]"} ${t[key]}`).join("\n"),
      }] },
  ] };
}
const plugin: SandboxedPlugin = {
  hooks: {
    "page:metadata": metadata,
    "plugin:activate": async (_event, ctx) => syncSchedule(ctx, await getSettings(ctx)),
    cron: async (event, ctx) => {
      if (event.name === cronName && (await getSettings(ctx)).dailyAudit) await runAudit(ctx);
    },
    "content:beforePublish": publicationPolicy,
    "content:beforeSchedule": publicationPolicy,
  },
  routes: {
    admin: {
      permission: auditPermission,
      handler: async (route, ctx): Promise<BlockResponse> => {
        const locale = language(route.ui?.locale);
        const t = messages[locale];
        const input = object(route.input);
        const values = object(input.values);
        if (route.ui?.surface === "dashboard-widget") {
          const report = await ctx.kv.get<AuditReport>(auditKey);
          return { blocks: [
            { type: "section", text: report ? `${t.auditAverage}: ${report.score}/100 · ${t.auditCount}: ${report.count}` : t.noReport },
            { type: "actions", elements: [{ type: "link", label: t.audit, target: { kind: "plugin-page", path: "/dashboard" } }] },
          ] };
        }
        if (route.ui?.surface !== "admin-page") return { blocks: [] };
        const canConfigure = (route.user?.role ?? 0) >= 50;
        const structured = structuredAction(input);
        const saving = input.type === "form_submit" && input.action_id === "save_settings";
        const savedSettings = await getSettings(ctx);
        let settings = canConfigure ? savedSettings : null;
        let feedback: string | undefined;
        if (saving && settings) {
          const result = await updateSettings(ctx, (current) => normalizeSettings({
            ...current, ...values, singleLocation: current.singleLocation, branches: current.branches,
          }));
          if (result.status === "saved") {
            if (result.previous.dailyAudit !== result.settings.dailyAudit) await syncSchedule(ctx, result.settings);
            settings = result.settings;
            feedback = t.settingsSaved;
          } else {
            feedback = result.status === "conflict" ? t.settingsConflict : t.invalidSettings;
          }
        }
        const restricted: Block[] = [{ type: "section", text: t.adminOnly }];
        return { blocks: [{
          type: "tab",
          block_id: "orclick_tabs",
          default_tab: structured ? 1 : saving ? 2 : 0,
          panels: [
            { label: t.audit, blocks: await auditView(input, ctx, t) },
            { label: t.structuredData, blocks: settings ? await structuredDataView(settings, input, values, ctx, t) : restricted },
            { label: t.settings, blocks: settings ? settingsBlocks(settings, t, feedback) : restricted },
            { label: t.guide, blocks: guideBlocks(locale, settings ?? savedSettings) },
          ],
        }] };
      },
    },
    "editor/analyze": {
      permission: "content:edit_own",
      handler: async (route, ctx): Promise<BlockResponse> => {
        const locale = language(route.ui?.locale);
        const t = messages[locale];
        const ref = route.ui?.entry;
        if (!ref || route.ui?.surface !== "content-editor-panel") return { blocks: [{ type: "section", text: t.noEntry }] };
        return runEditorPanel({ collection: ref.collection, id: ref.id, locale, input: object(route.input), ctx });
      },
    },
    "api/editor/analyze": {
      permission: "content:edit_own", methods: ["POST"], request: { body: "json" },
      handler: async (route, ctx): Promise<BlockResponse> => {
        const body = object(route.input);
        const locale = language(typeof body.locale === "string" ? body.locale : route.ui?.locale);
        const t = messages[locale];
        const parsed = singleInput.safeParse({ collection: body.collection, id: body.id });
        if (!parsed.success) return { blocks: [{ type: "section", text: t.noEntry }] };
        const raw = await ctx.content?.get(parsed.data.collection, parsed.data.id);
        if (!raw) return { blocks: [{ type: "section", text: t.insufficient }] };
        const role = route.user?.role ?? 0;
        const ownerId = typeof (raw as { authorId?: unknown }).authorId === "string" ? (raw as { authorId: string }).authorId : "";
        if (role < 40 && (!route.user?.id || route.user.id !== ownerId)) {
          return { blocks: [{ type: "section", text: t.insufficient }] };
        }
        return runEditorPanel({
          collection: parsed.data.collection,
          id: parsed.data.id,
          locale,
          input: object(body.interaction),
          ctx,
          preloadedRaw: raw,
        });
      },
    },
    "api/analyze": {
      permission: auditPermission, methods: ["POST"], request: { body: "json" },
      handler: (route, ctx) => singleResult(route.input, ctx),
    },
    "api/suggest": {
      permission: auditPermission, methods: ["POST"], request: { body: "json" },
      handler: async (route, ctx) => {
        const outcome = await singleResult(route.input, ctx);
        return outcome.ok ? { ok: true, suggestions: outcome.result.suggestions } : outcome;
      },
    },
    "api/audit": {
      permission: auditPermission, methods: ["POST"], request: { body: "json" },
      handler: async (_route, ctx) => ({ report: await runAudit(ctx) }),
    },
    "api/settings/read": {
      permission: auditPermission, methods: ["POST"], request: { body: "json" },
      handler: async (route, ctx) => {
        const body = object(route.input);
        const locale = language(typeof body.locale === "string" ? body.locale : route.ui?.locale);
        const canConfigure = (route.user?.role ?? 0) >= 50;
        const settings = await getSettings(ctx);
        return {
          ok: true,
          locale,
          canConfigure,
          settings,
          options: { globalOrganizationTypes, branchOrganizationTypes },
        };
      },
    },
    "api/settings/save": {
      permission: auditPermission, methods: ["POST"], request: { body: "json" },
      handler: async (route, ctx) => {
        const body = object(route.input);
        const locale = language(typeof body.locale === "string" ? body.locale : route.ui?.locale);
        const t = messages[locale];
        if ((route.user?.role ?? 0) < 50) return { ok: false, error: t.adminOnly };
        const action = typeof body.action === "string" ? body.action : "";
        const values = object(body.values);
        let successMessage: string = t.settingsSaved;
        let invalidMessage: string = t.invalidSettings;
        const result = await updateSettings(ctx, (current) => {
          switch (action) {
            case "use_single_location":
              return { ...current, singleLocation: true };
            case "use_multiple_locations":
              return { ...current, singleLocation: false };
            case "save_schema_settings":
              return normalizeSettings({
                ...current,
                ...values,
                singleLocation: current.singleLocation,
                branches: current.branches,
              });
            case "save_settings":
              return normalizeSettings({
                ...current,
                ...values,
                singleLocation: current.singleLocation,
                branches: current.branches,
              });
            case "save_social_profiles": {
              const targetId = typeof body.targetId === "string" ? body.targetId : "head";
              const mergedSameAs = mergeSocialProfiles(values);
              if (mergedSameAs === null) return null;
              if (targetId === "head") {
                successMessage = `${t.socialSavedFor} ${current.name || t.headOfficeLabel}.`;
                return normalizeSettings({ ...current, sameAs: mergedSameAs });
              }
              if (current.singleLocation) return null;
              const branch = current.branches.find((b) => b.id === targetId);
              if (!branch) { invalidMessage = t.branchUnavailable; return null; }
              successMessage = `${t.socialSavedFor} ${branch.name}.`;
              return {
                ...current,
                branches: current.branches.map((entry) =>
                  entry.id === targetId ? normalizeBranch({ ...entry, sameAs: mergedSameAs }) ?? entry : entry,
                ),
              };
            }
            case "save_branch": {
              if (current.singleLocation) return null;
              const branchId = typeof body.branchId === "string" && body.branchId ? body.branchId : crypto.randomUUID();
              const existingBranch = current.branches.find((entry) => entry.id === branchId);
              const updated = normalizeBranch({ ...(existingBranch ? { sameAs: existingBranch.sameAs } : {}), ...values, id: branchId });
              if (!updated) {
                invalidMessage = typeof values.name !== "string" || !values.name.trim() ? t.branchNameRequired : t.invalidSettings;
                return null;
              }
              const exists = current.branches.some((entry) => entry.id === branchId);
              successMessage = t.branchSaved;
              return {
                ...current,
                branches: exists
                  ? current.branches.map((entry) => (entry.id === branchId ? updated : entry))
                  : [...current.branches, updated],
              };
            }
            case "remove_branch": {
              if (current.singleLocation) return null;
              const branchId = typeof body.branchId === "string" ? body.branchId : "";
              if (!current.branches.some((entry) => entry.id === branchId)) {
                invalidMessage = t.branchUnavailable;
                return null;
              }
              successMessage = t.branchRemoved;
              return { ...current, branches: current.branches.filter((entry) => entry.id !== branchId) };
            }
            default:
              return null;
          }
        });
        if (result.status !== "saved") {
          return { ok: false, error: result.status === "conflict" ? t.settingsConflict : invalidMessage };
        }
        if (action === "save_settings" && result.previous.dailyAudit !== result.settings.dailyAudit) {
          await syncSchedule(ctx, result.settings);
        }
        return { ok: true, message: successMessage, settings: result.settings };
      },
    },
    "api/report": {
      permission: auditPermission, methods: ["POST"], request: { body: "json" },
      handler: async (_route, ctx) => ({ report: await ctx.kv.get<AuditReport>(auditKey) ?? null }),
    },
  },
  mcp: {
    tools: {
      analyzeContentSeo: { description: "Analyze SEO and citation readiness for a saved entry.", route: "api/analyze", input: singleInput },
      suggestSeoMetadata: { description: "Suggest a title and description for editor review.", route: "api/suggest", input: singleInput },
      runSiteSeoAudit: { description: "Analyze a bounded sample and store the report.", route: "api/audit", input: emptyInput },
      getSeoAuditReport: { description: "Read the last stored audit and per-entry checks.", route: "api/report", input: emptyInput },
    },
  },
};

export default plugin;
