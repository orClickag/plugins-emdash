import type { PluginContext } from "emdash/plugin";
import { analyzeEntry } from "./entries.js";
import { getSettings, includesCollection, type Limits } from "../core/settings.js";
import type { Check } from "./analyzer.js";

export const auditKey = "audit:last";
const collectionLimit = 10;
const entryLimit = 20;

export type AuditEntry = {
  collection: string; label: string; id: string; locale: string | null;
  title: string; score: number; missingDescription?: boolean; missingAlt?: boolean; duplicate?: boolean;
  checks?: Check[];
};

export type AuditReport = {
  generatedAt: string; count: number; score: number; missingDescriptions: number;
  duplicates: number; missingAlt: number; partial: boolean; entries: AuditEntry[]; limits?: Limits;
};

export async function runAudit(ctx: PluginContext): Promise<AuditReport | null> {
  const { schema, content } = ctx;
  if (!schema || !content) return null;
  const settings = await getSettings(ctx);
  const collections = (await schema.listCollections()).filter((item) => item.hasSeo && includesCollection(settings, item.slug));
  const entries: AuditEntry[] = [];
  const titles = new Map<string, number>();
  const titleKeys: string[] = [];
  const startedAt = new Date().toISOString();
  let missingAlt = 0;
  let partial = collections.length > collectionLimit;
  for (const collection of collections.slice(0, collectionLimit)) {
    const page = await content.list(collection.slug, { limit: entryLimit });
    partial ||= page.hasMore;
    const results = await Promise.all(page.items.map((entry) => analyzeEntry(ctx, collection.slug, entry, settings)));
    for (const [index, entry] of page.items.entries()) {
      const result = results[index];
      if (!result) {
        partial = true;
        continue;
      }
      const title = result.suggestions.title;
      const titleKey = (entry.seo?.title || title).trim().normalize("NFKC").toLowerCase();
      if (titleKey) titles.set(titleKey, (titles.get(titleKey) ?? 0) + 1);
      titleKeys.push(titleKey);
      missingAlt += result.metrics.missingAlt;
      entries.push({
        collection: collection.slug, label: collection.label, id: entry.id, locale: entry.locale,
        title: (title || entry.slug || entry.id).slice(0, 200), score: result.score,
        missingDescription: !entry.seo?.description?.trim(), missingAlt: result.metrics.missingAlt > 0,
        checks: result.checks,
      });
    }
  }
  for (const [index, entry] of entries.entries()) entry.duplicate = (titles.get(titleKeys[index]) ?? 0) > 1;
  const report = {
    generatedAt: startedAt, count: entries.length, score: entries.length ? Math.round(entries.reduce((sum, entry) => sum + entry.score, 0) / entries.length) : 0,
    missingDescriptions: entries.filter((entry) => entry.missingDescription).length,
    duplicates: entries.filter((entry) => entry.duplicate).length, missingAlt, partial, entries,
    limits: {
      titleMin: settings.titleMin, titleMax: settings.titleMax, descriptionMin: settings.descriptionMin,
      descriptionMax: settings.descriptionMax, wordsMin: settings.wordsMin, slugMax: settings.slugMax,
    },
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    const previous = await ctx.kv.getVersioned<AuditReport>(auditKey);
    if (previous && previous.value.generatedAt >= startedAt) return previous.value;
    const write = await ctx.kv.compareAndSet(auditKey, previous?.revision ?? null, report);
    if (write.applied) return report;
  }
  return await ctx.kv.get<AuditReport>(auditKey) ?? report;
}
