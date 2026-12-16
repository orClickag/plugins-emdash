import type { PluginContext } from "emdash/plugin";
import { analyze } from "./analyzer.js";
import type { Limits } from "../core/settings.js";

export type Entry = NonNullable<Awaited<ReturnType<NonNullable<PluginContext["content"]>["get"]>>>;

export function entryKey(kind: string, collection: string, id: string) {
  return `${kind}:${encodeURIComponent(collection)}:${encodeURIComponent(id)}`;
}

export async function savedEntry(ctx: PluginContext, collection: string, entry: Entry, draft = true) {
  const revisionId = draft ? entry.draftRevisionId : entry.liveRevisionId;
  if (!revisionId || (draft && revisionId === entry.liveRevisionId)) return entry;
  const revision = await ctx.content?.getRevision?.(collection, entry.id, revisionId);
  if (!revision) return null;
  const fields = Object.fromEntries(Object.entries(revision.data).filter(([key]) => !key.startsWith("_")));
  const slug = revision.data._slug;
  return {
    ...entry,
    data: draft ? { ...entry.data, ...fields } : fields,
    slug: draft && (typeof slug === "string" || slug === null) ? slug : entry.slug,
    updatedAt: revision.createdAt,
  };
}

export async function analyzeEntry(ctx: PluginContext, collection: string, entry: Entry, limits: Limits, draft = true) {
  const version = await savedEntry(ctx, collection, entry, draft);
  if (!version) return null;
  const keyword = await ctx.kv.get<string>(entryKey("keyword", collection, entry.id));
  return analyze(keyword == null ? version.data : { ...version.data, focus_keyword: keyword }, version.seo, version.slug, limits, ctx.site.url);
}
