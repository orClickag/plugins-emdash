import { DatabaseSync } from "node:sqlite";
import { parseArgs } from "node:util";

const { values: { apply, from }, positionals: files } = parseArgs({
  allowPositionals: true,
  options: { apply: { type: "boolean", default: false }, from: { type: "string" } },
});
if (files.length !== 1) {
  console.error("Usage: node scripts/migrate-toolkit.mjs /path/to/data.db [--from plugin-id] [--apply]");
  process.exitCode = 1;
} else {
  const db = new DatabaseSync(files[0], { readOnly: !apply });
  try {
    if (apply) db.exec("BEGIN IMMEDIATE");
    const provider = selectToolkit(db, from);
    const read = db.prepare("SELECT value FROM options WHERE name = ?");
    const readOption = (name) => JSON.parse(read.get(name)?.value ?? "null");
    const seo = readOption(`plugin:${provider}:settings:seo_settings`) ?? {};
    const schema = readOption(`plugin:${provider}:settings:schema_settings`) ?? {};
    const settings = {};
    for (const [target, source] of Object.entries({
      titleMin: "titleMinLength", titleMax: "titleMaxLength", descriptionMin: "descriptionMinLength",
      descriptionMax: "descriptionMaxLength", wordsMin: "minWordCount",
    })) {
      if (Number.isInteger(seo[source]) && seo[source] >= 1 && seo[source] <= 5000) settings[target] = seo[source];
    }
    if ((settings.titleMin ?? 25) > (settings.titleMax ?? 60)) {
      delete settings.titleMin;
      delete settings.titleMax;
    }
    if ((settings.descriptionMin ?? 70) > (settings.descriptionMax ?? 160)) {
      delete settings.descriptionMin;
      delete settings.descriptionMax;
    }
    if (Array.isArray(seo.targetCollections)) {
      const slugs = seo.targetCollections.filter((slug) => typeof slug === "string" && /^[a-z0-9_-]+$/.test(slug)).join(", ");
      if (slugs.length <= 500) settings.collections = slugs;
    }
    if (typeof seo.titleTemplate === "string" && seo.titleTemplate.length <= 500) {
      settings.titleTemplate = seo.titleTemplate.replaceAll("{{title}}", "{title}").replaceAll("{{siteName}}", "{site}").replaceAll("{{description}}", "{description}");
    }
    if (schema.enableOrganizationSchema !== false && schema.entityType !== "Person") {
      if (typeof schema.entityName === "string" && schema.entityName.length <= 500) settings.name = schema.entityName;
      for (const [target, value] of Object.entries({ url: schema.entityUrl, logo: schema.logoUrl })) {
        if (publicUrl(value)) settings[target] = value;
      }
      if (Array.isArray(schema.sameAs)) {
        const profiles = schema.sameAs.filter(publicUrl).join("\n");
        if (profiles.length <= 4000) settings.sameAs = profiles;
      }
    }
    for (const [target, source] of Object.entries({
      websiteEnabled: "enableWebSiteSchema", breadcrumbsEnabled: "enableBreadcrumbs", faqEnabled: "enableFaqSchema",
    })) {
      if (typeof schema[source] === "boolean") settings[target] = schema[source];
    }
    if (typeof schema.defaultRobots === "string" && /^[\x20-\x7e]{0,500}$/.test(schema.defaultRobots)) settings.defaultRobots = schema.defaultRobots.trim();
    if (["summary", "summary_large_image"].includes(schema.twitterCard)) settings.twitterCard = schema.twitterCard;
    if (typeof schema.twitterSite === "string" && /^@[a-z0-9_]{1,15}$/i.test(schema.twitterSite)) settings.twitterSite = schema.twitterSite;
    const available = new Set(Object.keys(settings));
    const destination = "plugin:seo-orclick:settings:orclick:settings";
    const hadSettings = read.get(destination) !== undefined;
    const rows = db.prepare("SELECT data FROM _plugin_storage WHERE plugin_id = ? AND collection = 'keywords'").all(provider);
    const keywords = rows.map(({ data }) => JSON.parse(data)).filter((entry) =>
      typeof entry?.collection === "string" && /^[a-z0-9_-]+$/.test(entry.collection) &&
      typeof entry.entryId === "string" && /^[a-zA-Z0-9_-]+$/.test(entry.entryId));
    const write = apply ? db.prepare("INSERT INTO options (name, value) VALUES (?, ?) ON CONFLICT(name) DO NOTHING") : null;
    if (write && !hadSettings && available.size) write.run(destination, JSON.stringify(settings));
    let added = 0;
    for (const { collection, entryId, focusKeyword, schemaType, enableFaq } of keywords) {
      const suffix = `${collection}:${entryId}`;
      const pairs = [];
      if (typeof focusKeyword === "string" && focusKeyword.length <= 200) pairs.push([`keyword:${suffix}`, focusKeyword]);
      const hasSchema = ["Article", "BlogPosting", "NewsArticle", "TechArticle", "WebPage"].includes(schemaType);
      if (hasSchema || typeof enableFaq === "boolean") {
        pairs.push([`schema:${suffix}`, {
          pageType: "WebPage",
          articleType: schemaType === "WebPage" ? "none" : hasSchema ? schemaType : "auto",
          ...(typeof enableFaq === "boolean" && { faqEnabled: enableFaq }),
        }]);
      }
      for (const [key, value] of pairs) {
        const option = `plugin:seo-orclick:${key}`;
        if (read.get(option) === undefined) {
          if (write) write.run(option, JSON.stringify(value));
          added++;
        }
      }
    }
    if (apply) db.exec("COMMIT");
    console.log(JSON.stringify({
      applied: apply, sourcePlugin: provider, settingsAlreadyExist: hadSettings,
      settings: hadSettings ? [] : [...available], entryValues: added,
    }, null, 2));
  } finally {
    db.close();
  }
}

function selectToolkit(db, requested) {
  const registryToolkits = db.prepare("SELECT plugin_id, status FROM _plugin_state WHERE source = 'registry' AND registry_slug = 'seo-toolkit' ORDER BY plugin_id").all();
  if (requested) {
    if (requested === "seo-toolkit" || registryToolkits.some(({ plugin_id }) => plugin_id === requested)) return requested;
    throw new Error(`SEO Toolkit installation not found: ${requested}`);
  }
  const active = registryToolkits.filter(({ status }) => status === "active");
  if (active.length > 1) throw new Error(`Select a source with --from: ${active.map(({ plugin_id }) => plugin_id).join(", ")}`);
  return active[0]?.plugin_id ?? "seo-toolkit";
}

function publicUrl(value) {
  if (typeof value !== "string" || value.length > 500 || /[\u0000-\u0020\\]/u.test(value)) return false;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}
