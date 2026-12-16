import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";

it("migrates the active registry Toolkit and preserves existing Orclick values", () => {
  const dir = mkdtempSync(join(tmpdir(), "orclick-migrate-"));
  const path = join(dir, "data.db");
  const db = new DatabaseSync(path);
  const script = fileURLToPath(new URL("../../scripts/migrate-toolkit.mjs", import.meta.url));
  try {
    db.exec(`
      CREATE TABLE options (name TEXT PRIMARY KEY, value TEXT);
      CREATE TABLE _plugin_state (plugin_id TEXT, source TEXT, status TEXT, registry_slug TEXT);
      CREATE TABLE _plugin_storage (plugin_id TEXT, collection TEXT, data TEXT);
      INSERT INTO _plugin_state VALUES ('r_toolkit', 'registry', 'active', 'seo-toolkit');
      INSERT INTO _plugin_state VALUES ('r_other', 'registry', 'inactive', 'seo-toolkit');
    `);
    const set = db.prepare("INSERT INTO options VALUES (?, ?)");
    set.run("plugin:r_toolkit:settings:seo_settings", JSON.stringify({ minWordCount: 180 }));
    set.run("plugin:seo-toolkit:settings:seo_settings", JSON.stringify({ minWordCount: 260 }));
    set.run("plugin:seo-orclick:keyword:pages:ABC", JSON.stringify("Existing keyword"));
    db.prepare("INSERT INTO _plugin_storage VALUES (?, ?, ?)").run("r_toolkit", "keywords", JSON.stringify({
      collection: "pages", entryId: "ABC", focusKeyword: "Previous keyword", schemaType: "auto", enableFaq: false,
    }));

    const migrate = (...args: string[]) => {
      const result = spawnSync(process.execPath, [script, path, ...args], { encoding: "utf8" });
      expect(result.status, result.stderr).toBe(0);
      return JSON.parse(result.stdout);
    };
    const get = (name: string) => db.prepare("SELECT value FROM options WHERE name = ?").get(name)?.value;

    expect(migrate()).toMatchObject({ applied: false, sourcePlugin: "r_toolkit", entryValues: 1 });
    expect(migrate("--from", "seo-toolkit")).toMatchObject({ sourcePlugin: "seo-toolkit", entryValues: 0 });
    expect(get("plugin:seo-orclick:settings:orclick:settings")).toBeUndefined();
    expect(migrate("--apply")).toMatchObject({ applied: true, sourcePlugin: "r_toolkit", entryValues: 1 });
    expect(get("plugin:seo-orclick:settings:orclick:settings")).toBe(JSON.stringify({ wordsMin: 180 }));
    expect(get("plugin:seo-orclick:keyword:pages:ABC")).toBe(JSON.stringify("Existing keyword"));
    expect(get("plugin:seo-orclick:schema:pages:ABC")).toBe(JSON.stringify({ pageType: "WebPage", articleType: "auto", faqEnabled: false }));
    expect(migrate("--apply")).toMatchObject({ settingsAlreadyExist: true, entryValues: 0 });
    expect(get("plugin:r_toolkit:settings:seo_settings")).toBe(JSON.stringify({ minWordCount: 180 }));
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
