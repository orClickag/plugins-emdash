import type { PageMetadataContribution } from "emdash";
import type { PageMetadataEvent, PluginContext } from "emdash/plugin";
import { hasNoIndex } from "../analysis/analyzer.js";
import { entryKey, savedEntry } from "../analysis/entries.js";
import { whatsappUrl } from "../core/contacts.js";
import { getSettings, type OrganizationDetails, type Settings } from "../core/settings.js";
import { httpUrl } from "../core/urls.js";
import { articleTypes, resolveWebPageType } from "../schema/emdash/index.js";
import { extractFaqItems } from "../schema/emdash/faq.js";
import { buildWebPageSchema } from "../schema/schemas/page.js";
import { postSchema } from "../schema/schemas/post.js";
import { buildWebsiteSchema } from "../schema/schemas/website.js";
import { buildFaqSchema } from "../schema/schemas/faq.js";
import { breadcrumbList, schemaGraph } from "../schema/builders.js";

type Page = PageMetadataEvent["page"];
type GraphNode = Record<string, unknown> & { "@type": string };
export type EntrySchema = { pageType: string; articleType: string; faqEnabled?: boolean; branchId?: string };

function organizationDetails(details: OrganizationDetails) {
  const { name, organizationType, email, telephone, streetAddress, addressLocality, addressRegion, postalCode, addressCountry, contacts } = details;
  const address = Object.fromEntries(Object.entries({ streetAddress, addressLocality, addressRegion, postalCode, addressCountry }).filter(([, value]) => value));
  const sameAs = [...new Set(details.sameAs.split(/\s+/).flatMap((value) => httpUrl(value)?.href ?? []))];
  const contactPoints = (contacts ?? []).map((entry) => {
    if (entry.type === "email") {
      return { "@type": "ContactPoint", email: entry.value, ...(entry.label && { contactType: entry.label }) };
    }
    if (entry.type === "whatsapp") {
      const wa = whatsappUrl(entry.value);
      return {
        "@type": "ContactPoint",
        telephone: entry.value,
        contactType: entry.label || "WhatsApp",
        ...(wa && { url: wa }),
      };
    }
    return { "@type": "ContactPoint", telephone: entry.value, ...(entry.label && { contactType: entry.label }) };
  });
  const contactPoint = contactPoints.length > 1
    ? contactPoints
    : contactPoints.length === 1
      ? contactPoints[0]
      : (email || telephone ? { "@type": "ContactPoint", ...(email && { email }), ...(telephone && { telephone }) } : undefined);
  return {
    "@type": organizationType, name,
    ...(details.logo && { logo: httpUrl(details.logo)?.href }),
    ...(email && { email }), ...(telephone && { telephone }),
    ...(Object.keys(address).length > 0 && { address: { "@type": "PostalAddress", ...address } }),
    ...(contactPoint ? { contactPoint } : {}),
    ...(sameAs.length > 0 && { sameAs }),
  };
}

export function organizationNode(settings: Settings, root: string) {
  if (!settings.name) return null;
  return {
    ...organizationDetails(settings),
    "@id": `${root}#organization`, url: httpUrl(settings.url)?.href ?? root,
  };
}

export function pageGraph(page: Page, settings: Settings, selection?: EntrySchema | null, body?: unknown) {
  const request = httpUrl(page.url);
  const base = httpUrl(page.siteUrl) ?? request;
  let canonical = httpUrl(page.canonical, base?.href);
  if (!canonical && request && base) {
    canonical = new URL(base.origin);
    canonical.pathname = request.pathname;
  }
  const title = page.pageTitle || page.title;
  if (!canonical || !base || !title) return null;
  canonical.hash = "";
  base.hash = "";
  base.search = "";
  if (!base.pathname.endsWith("/")) base.pathname += "/";
  const root = base.href;
  const url = canonical.href;
  const image = httpUrl(page.image, url)?.href;
  const selectedBranch = !settings.singleLocation ? settings.branches.find((branch) => branch.id === selection?.branchId) : undefined;
  const branches = settings.singleLocation ? [] : selectedBranch ? [selectedBranch] : selection?.branchId ? [] : settings.branches;
  const organization = organizationNode({ ...settings, name: settings.name || (branches.length ? page.siteName || "" : "") }, root);
  const branchNodes = branches.map((branch) => {
    const url = httpUrl(branch.url)?.href;
    return {
      ...organizationDetails(branch), "@id": `${root}#branch-${branch.id}`,
      ...(url && { url }),
      ...(organization && { parentOrganization: { "@id": organization["@id"] } }),
    };
  });
  const website = settings.websiteEnabled ? buildWebsiteSchema({ url: root, name: page.siteName || title, publisher: !!organization, searchTemplate: settings.searchTemplate }) : null;
  const crumbs = page.breadcrumbs === undefined && canonical.pathname.replace(/\/$/, "") !== base.pathname.replace(/\/$/, "")
    ? [{ name: settings.homeLabel || page.siteName || "Home", url: root }, { name: title, url }]
    : (page.breadcrumbs ?? []).flatMap(({ name, url: item }) => {
      const target = httpUrl(item, root);
      return name && target ? [{ name, url: target.href }] : [];
    });
  if (settings.homeLabel && crumbs[0]?.url === root) crumbs[0].name = settings.homeLabel;
  const breadcrumb = settings.breadcrumbsEnabled && crumbs.length >= 2 ? {
    "@type": "BreadcrumbList" as const, "@id": `${url}#breadcrumb`,
    itemListElement: breadcrumbList(crumbs).itemListElement,
  } : null;
  const questions = new Set<string>();
  const faqItems = settings.faqEnabled && selection?.faqEnabled !== false ? extractFaqItems(body).filter(({ question }) => {
    if (questions.has(question)) return false;
    questions.add(question);
    return true;
  }).slice(0, 24) : [];
  const faq = buildFaqSchema(faqItems, undefined, root);
  const isArticle = selection?.articleType === "none" ? false :
    articleTypes.some((type) => type === selection?.articleType) || page.pageType === "article" || page.content?.collection === "posts";
  const article = isArticle ? postSchema({
    title, description: page.description, heroImage: image,
    pubDate: page.articleMeta?.publishedTime, updatedDate: page.articleMeta?.modifiedTime,
    article: { schemaType: selection?.articleType, author: { name: page.articleMeta?.author } },
  }, url, root.replace(/\/$/, ""), !!organization, { inLanguage: page.locale }) : null;
  const type = resolveWebPageType(selection?.pageType);
  const webPage = {
    ...buildWebPageSchema({
      title, url, description: page.description, websiteUrl: root, image, publisher: !!organization,
      inLanguage: page.locale, isPartOf: website && { "@id": website["@id"] },
      breadcrumb: breadcrumb && { "@id": breadcrumb["@id"] },
      mainEntity: article ? { "@id": article["@id"] } : undefined,
    }),
    "@type": faq ? "FAQPage" : type === "FAQPage" ? "WebPage" : type,
    ...(selectedBranch ? { about: { "@id": `${root}#branch-${selectedBranch.id}` } } : {}),
    ...(faq ? { mainEntity: faq.mainEntity } : {}),
  };
  const rootOrganization = organization && branchNodes.length ? {
    ...organization, subOrganization: branchNodes.map((branch) => ({ "@id": branch["@id"] })),
  } : organization;
  const nodes: Array<GraphNode | null> = [rootOrganization, ...branchNodes, website, breadcrumb, webPage, article];
  return schemaGraph(nodes.filter((node) => node !== null));
}

export async function metadata({ page }: PageMetadataEvent, ctx: PluginContext): Promise<PageMetadataContribution[] | null> {
  if (page.preview || page.kind !== "content" || !page.content || hasNoIndex(page.seo?.robots)) return null;
  const { collection, id } = page.content;
  const entry = await ctx.content?.get(collection, id);
  if (entry?.status !== "published" || entry.seo?.noIndex) return null;
  const settings = await getSettings(ctx);
  const result: PageMetadataContribution[] = [];
  if (settings.defaultRobots && !page.seo?.robots) {
    result.push({ kind: "meta", name: "robots", content: settings.defaultRobots });
    if (hasNoIndex(settings.defaultRobots)) return result;
  }
  const metaKeywords = await ctx.kv.get<string>(entryKey("meta-keywords", collection, id));
  if (metaKeywords) result.push({ kind: "meta", name: "keywords", content: metaKeywords });
  if (settings.schemaEnabled) {
    const [selection, live] = await Promise.all([
      ctx.kv.get<EntrySchema>(entryKey("schema", collection, id)), savedEntry(ctx, collection, entry, false),
    ]);
    const graph = live && pageGraph({
      ...page,
      siteUrl: page.siteUrl || ctx.site.url,
      locale: entry.locale || page.locale || ctx.site.locale,
      articleMeta: {
        ...page.articleMeta,
        publishedTime: page.articleMeta?.publishedTime || live.publishedAt,
        modifiedTime: entry.liveRevisionId ? live.updatedAt : page.articleMeta?.modifiedTime || live.publishedAt,
      },
    }, settings, selection, live.data.content ?? live.data.body);
    if (graph) result.push({ kind: "jsonld", id: "primary", graph: { ...graph } });
  }
  if (settings.ogSiteName) result.push({ kind: "property", property: "og:site_name", content: settings.ogSiteName });
  const titleParts = { title: page.pageTitle || page.title || "", site: page.siteName || ctx.site.name, description: page.description || "" };
  const suggestedTitle = settings.titleTemplate.replace(/\{(title|site|description)\}/g, (_, key: keyof typeof titleParts) => titleParts[key]).trim().slice(0, 500);
  if (settings.titleTemplate && suggestedTitle && !entry.seo?.title && !page.seo?.ogTitle) {
    result.push({ kind: "property", property: "og:title", content: suggestedTitle });
    result.push({ kind: "meta", name: "twitter:title", content: suggestedTitle });
  }
  if (settings.twitterCard) result.push({ kind: "meta", name: "twitter:card", content: settings.twitterCard });
  if (settings.twitterSite) result.push({ kind: "meta", name: "twitter:site", content: settings.twitterSite });
  return result;
}
