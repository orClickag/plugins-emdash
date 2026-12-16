import { defaultLimits } from "../core/settings.js";
import { httpUrl } from "../core/urls.js";

export const baseCheckIds = ["titleCheck", "description", "content", "headings", "hierarchy", "images", "link", "slug", "indexing"] as const;
export const keywordCheckIds = ["keywordTitle", "keywordDescription", "keywordContent"] as const;

export type Check = {
  id: (typeof baseCheckIds)[number] | (typeof keywordCheckIds)[number];
  passed: boolean;
  detail: string;
};

const textFields = new Set(["text", "body", "headline", "subheadline", "description", "answer", "question", "quote", "title", "name", "points", "features", "image_caption", "eyebrow", "label", "link_label", "primary_cta_label", "secondary_cta_label", "cta_label", "value", "author", "role", "company", "price", "period"]);
const linkFields = new Set(["cta_url", "link_url", "eyebrow_url", "primary_cta_url", "secondary_cta_url"]);
const imageFields = new Set(["image", "featured_image", "avatar", "logo"]);
const marketingHeadings: Readonly<Record<string, { field: string; title: string }>> = {
  marketing_features: { field: "features", title: "title" },
  marketing_pricing: { field: "plans", title: "name" },
  marketing_contact: { field: "options", title: "title" },
};
const record = (value: unknown) => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const terms = (value: string) => value.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];

export const hasNoIndex = (robots: unknown) => /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(text(robots));
export const gradeForScore = (score: number) => score >= 80 ? "good" : score >= 50 ? "fair" : "poor";

export function analyze(data: Record<string, unknown>, seo: unknown, slug?: string | null, limits: typeof defaultLimits & { defaultRobots?: string } = defaultLimits, siteUrl?: string) {
  const meta = record(seo);
  const content = data.content ?? data.body;
  const hero = Array.isArray(content) ? content.map(record).find((block) => block._type === "marketing_hero") : undefined;
  const title = text(meta.title) || text(data.title) || text(hero?.headline);
  const description = text(meta.description) || text(data.excerpt) || text(hero?.subheadline);
  const texts: string[] = [];
  const headingLevels: number[] = [];
  const seen = new Set<object>();
  let images = 0;
  let missingAlt = 0;
  let links = 0;
  let invalidLinks = 0;
  let hasSource = false;
  let visited = 0;
  let openingParagraph = "";
  const site = httpUrl(siteUrl);

  function addLink(value: string) {
    if (/^(mailto|tel):[^\s]+$/i.test(value) || /^#[^\s]+$/.test(value)) links++;
    else if (httpUrl(value, site?.href ?? "https://orclick.invalid/")) {
      links++;
      const target = httpUrl(value);
      hasSource ||= !!target && target.origin !== site?.origin;
    } else invalidLinks++;
  }

  function walk(value: unknown, key = "", parent = "", depth = 0, fallbackAlt = ""): void {
    if (depth > 30 || ++visited > 20_000 || value == null) return;
    if (typeof value === "string") {
      if (textFields.has(key) && value.trim()) texts.push(value.slice(0, 10_000));
      if ((linkFields.has(key) || key === "href" || (key === "url" && parent === "link")) && value.trim()) addLink(value.trim());
      return;
    }
    if (typeof value !== "object" || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
      for (const item of value) walk(item, key, parent, depth + 1, fallbackAlt);
      return;
    }
    const node = record(value);
    const type = text(node._type);
    if (type === "block" && Array.isArray(node.children)) {
      const children = node.children.map(record);
      const paragraph = children.map((child) => typeof child.text === "string" ? child.text : "").join("").trim();
      if (paragraph) texts.push(paragraph.slice(0, 10_000));
      if (!openingParagraph && (!node.style || node.style === "normal") && !node.listItem) openingParagraph = paragraph;
      const marks = new Set(children.flatMap((child) => Array.isArray(child.marks) ? child.marks : []));
      if (Array.isArray(node.markDefs)) {
        for (const mark of node.markDefs.map(record)) {
          if (marks.has(mark._key)) walk(mark, "markDefs", type, depth + 1);
        }
      }
      for (const child of children) {
        if (typeof child.text !== "string") walk(child, "children", type, depth + 1);
      }
    }
    if (type === "block" && /^h[1-6]$/.test(text(node.style))) {
      headingLevels.push(Number(text(node.style)[1]));
    } else if (type.startsWith("marketing_") && text(node.headline)) {
      headingLevels.push(type === "marketing_hero" ? 1 : 2);
    }
    const heading = marketingHeadings[type];
    if (heading) {
      const items = node[heading.field];
      if (Array.isArray(items)) {
        for (const item of items) {
          if (text(record(item)[heading.title])) headingLevels.push(text(node.headline) || type === "marketing_features" ? 3 : 2);
        }
      }
    }
    if (!(parent === "marketing_cta" && key === "image") && (type === "image" || imageFields.has(key)) &&
        (text(node.src) || text(node.id) || text(node.url) || text(node.previewUrl) || text(record(node.asset)._ref))) {
      images++;
      if (!text(node.alt) && !fallbackAlt) missingAlt++;
    }
    for (const [field, child] of Object.entries(node)) {
      if (type === "block" && (field === "children" || field === "markDefs")) continue;
      walk(child, field, type, depth + 1, field === "logo" ? text(node.name) : "");
    }
  }

  walk(content);
  walk(data.featured_image, "featured_image");
  const body = texts.join(" ");
  const words = terms(body).length;
  const headings = headingLevels.filter((level) => level > 1).length;
  let previous = 1;
  let hierarchyIssues = 0;
  // The page and article templates supply the H1 when there is no hero.
  let hasH1 = !hero || !text(hero.headline);
  for (const level of headingLevels) {
    if (level > previous + 1 || (level === 1 && (hasH1 || previous > 1))) hierarchyIssues++;
    hasH1 ||= level === 1;
    previous = level;
  }

  const keyword = text(data.focus_keyword);
  const normalized = (value: string) => terms(value.normalize("NFKC").toLowerCase()).join(" ");
  const containsKeyword = (value: string) => normalized(keyword) !== "" && ` ${normalized(value)} `.includes(` ${normalized(keyword)} `);
  const inRange = (value: string, min: number, max: number) => Array.from(value).length >= min && Array.from(value).length <= max;
  const noIndex = meta.noIndex === true || hasNoIndex(text(meta.robots) || limits.defaultRobots);
  const baseChecks = {
    titleCheck: { passed: inRange(title, limits.titleMin, limits.titleMax), detail: String(Array.from(title).length) },
    description: { passed: inRange(description, limits.descriptionMin, limits.descriptionMax), detail: String(Array.from(description).length) },
    content: { passed: words >= limits.wordsMin, detail: String(words) },
    headings: { passed: headings > 0, detail: String(headings) },
    hierarchy: { passed: hierarchyIssues === 0, detail: String(hierarchyIssues) },
    images: { passed: missingAlt === 0, detail: `${missingAlt}/${images}` },
    link: { passed: links > 0 && invalidLinks === 0, detail: invalidLinks ? `${links} / ${invalidLinks}` : String(links) },
    slug: { passed: !!slug && slug.length <= limits.slugMax && /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u.test(slug), detail: slug || "—" },
    indexing: { passed: !noIndex, detail: noIndex ? "noindex" : "index" },
  };
  const checks: Check[] = baseCheckIds.map((id) => ({ id, ...baseChecks[id] }));
  if (keyword) {
    const keywordValues = { keywordTitle: title, keywordDescription: description, keywordContent: body };
    checks.push(...keywordCheckIds.map((id) => ({ id, passed: containsKeyword(keywordValues[id]), detail: keyword })));
  }
  const aio = {
    summary: terms(text(hero?.subheadline) || text(data.excerpt) || openingParagraph || text(data.body)).length >= 12,
    structure: headings >= 2 && hierarchyIssues === 0,
    sources: hasSource,
    specifics: /\d+(?:[,.]\d+)?\s?(?:%|\p{L}+)/u.test(body),
  };
  const score = Math.round(checks.filter((check) => check.passed).length / checks.length * 100);
  return {
    checks, score, grade: gradeForScore(score),
    metrics: { missingAlt, invalidLinks, readingMinutes: Math.ceil(words / 200) }, aio,
    suggestions: { title: text(data.title) || text(hero?.headline), description: text(hero?.subheadline) || text(data.excerpt) },
  } as const;
}
