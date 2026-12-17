import { afterEach, expect, it } from "vitest";
import { createPluginRuntimeTestHost, type PluginRuntimeTestHost } from "@emdash-cms/plugin-test";

let host: PluginRuntimeTestHost | undefined;
afterEach(async () => { await host?.dispose(); host = undefined; });

it("saves and reloads a keyword through the authenticated editor panel", async () => {
  host = await createPluginRuntimeTestHost();
  const editor = await host.fixtures.user({ email: "editor@example.com", role: "editor" });
  await host.fixtures.collection({ slug: "pages", label: "Pages", fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "sample", data: { title: "Example" }, authorId: editor.id });
  const first = await host.admin.loadEditorPanel("seo-analyzer", "pages", entry.id, { user: editor, locale: "pt-BR" });
  expect(first.blocks.filter(block => block.type === "form")).toHaveLength(1);
  expect(first.blocks[1]).toMatchObject({ type: "fields", fields: [
    { label: "Erros / Avisos", value: "2 / 3" },
    { label: "Tempo de leitura", value: "0 min" },
  ] });
  expect(first.blocks.filter(block => block.type === "banner" && block.variant === "alert")).toHaveLength(5);
  const approved = first.blocks.find(block => block.type === "accordion");
  expect(approved).toMatchObject({ label: "Verificações aprovadas (4/9)", default_open: false });
  expect(approved?.blocks).toHaveLength(4);
  expect(JSON.stringify(first)).toContain("Salvar e reanalisar");
  expect(JSON.stringify(first)).toContain("Palavra-chave principal");
  expect(JSON.stringify(first)).toContain("Palavras-chave SEO");
  expect(JSON.stringify(first)).toContain('"action_id":"pageType"');
  expect(JSON.stringify(first)).not.toContain('"action_id":"articleType"');
  await host.admin.submitEditorPanel("seo-analyzer", "pages", entry.id, "save_schema", { pageType: "WebPage", articleType: "auto", keyword: "exemplo", metaKeywords: " café, , chá " }, { user: editor, locale: "pt-BR", blockId: "entry_schema" });
  const reloaded = await host.admin.loadEditorPanel("seo-analyzer", "pages", entry.id, { user: editor, locale: "pt-BR" });
  expect(JSON.stringify(reloaded)).toContain("exemplo");
  expect(JSON.stringify(reloaded)).toContain("café, chá");
  expect((await host.actions.content.publish("pages", entry.id)).success).toBe(true);
  const page = { kind: "content", pageType: "website", url: "https://site.example/sample", path: "/sample", title: "Example", canonical: null, description: null, image: null, siteName: "Example", locale: "en", preview: false, content: { collection: "pages", id: entry.id, slug: "sample" } };
  expect(await host.transport.invokeHook("page:metadata", { page })).toEqual(expect.arrayContaining([{ kind: "meta", name: "keywords", content: "café, chá" }]));
  const invalidMeta = await host.admin.submitEditorPanel("seo-analyzer", "pages", entry.id, "save_schema", { pageType: "WebPage", articleType: "auto", metaKeywords: "x".repeat(501) }, { user: editor, locale: "pt-BR", blockId: "entry_schema" });
  expect(JSON.stringify(invalidMeta)).toContain("até 500 caracteres");
  const invalid = await host.admin.submitEditorPanel("seo-analyzer", "pages", entry.id, "save_schema", { pageType: "WebPage", articleType: "auto", keyword: "x".repeat(201) }, { user: editor, locale: "pt-BR", blockId: "entry_schema" });
  expect(JSON.stringify(invalid)).toContain("até 200 caracteres");
  const afterInvalid = await host.admin.loadEditorPanel("seo-analyzer", "pages", entry.id, { user: editor, locale: "pt-BR" });
  expect(JSON.stringify(afterInvalid)).toContain("exemplo");
  const outsider = await host.fixtures.user({ email: "author@example.com", role: "author" });
  await expect(host.admin.loadEditorPanel("seo-analyzer", "pages", entry.id, { user: outsider })).rejects.toThrow();
});

it("offers article types only for posts and saves the selected type", async () => {
  host = await createPluginRuntimeTestHost({ site: { url: "https://site.example" } });
  const editor = await host.fixtures.user({ email: "post-editor@example.com", role: "editor" });
  await host.fixtures.collection({ slug: "posts", label: "Posts", hasSeo: true, fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("posts", { slug: "sample", data: { title: "Example" }, authorId: editor.id });
  const panel = await host.admin.loadEditorPanel("seo-analyzer", "posts", entry.id, { user: editor });
  expect(JSON.stringify(panel)).toContain('"action_id":"articleType"');
  expect(JSON.stringify(panel)).not.toContain('"action_id":"pageType"');
  const saved = await host.admin.submitEditorPanel("seo-analyzer", "posts", entry.id, "save_schema", { articleType: "NewsArticle" }, { user: editor, blockId: "entry_schema" });
  expect(JSON.stringify(saved)).toContain('"initial_value":"NewsArticle"');
  expect((await host.actions.content.publish("posts", entry.id)).success).toBe(true);
  const page = { kind: "content", pageType: "article", url: "https://site.example/posts/sample", path: "/posts/sample", title: "Example", canonical: null, description: null, image: null, siteName: "Example", locale: "en", preview: false, content: { collection: "posts", id: entry.id, slug: "sample" } };
  expect(JSON.stringify(await host.transport.invokeHook("page:metadata", { page }))).toContain('"@type":"NewsArticle"');
});

it("runs a bounded audit and restricts it to editors", async () => {
  host = await createPluginRuntimeTestHost();
  const editor = await host.fixtures.user({ email: "audit-editor@example.com", role: "editor" });
  const author = await host.fixtures.user({ email: "audit-author@example.com", role: "author" });
  await host.fixtures.collection({ slug: "pages", label: "Pages", hasSeo: true, fields: [{ slug: "title", label: "Title", type: "string" }] });
  for (let i = 0; i < 21; i++) {
    await host.fixtures.content("pages", { slug: `page-${i}`, data: { title: "Repeated title" }, authorId: editor.id });
  }
  await host.fixtures.collection({ slug: "articles", label: "Articles", hasSeo: true, fields: [{ slug: "title", label: "Title", type: "string" }] });
  await host.fixtures.content("articles", { slug: "other", data: { title: "Unique article" }, authorId: editor.id });
  await expect(host.admin.loadPage("/dashboard", { user: author })).rejects.toThrow();
  const initial = await host.admin.loadPage("/dashboard", { user: editor, locale: "pt-BR" });
  expect(JSON.stringify(initial)).toContain("Nenhuma auditoria disponível.");
  const response = await host.admin.act("/dashboard", "run_audit", { user: editor, locale: "pt-BR" });
  const text = JSON.stringify(response);
  const tabs = response.blocks[0];
  expect(tabs.type).toBe("tab");
  if (tabs.type !== "tab") throw new Error("Audit panel missing");
  const blocks = tabs.panels[0].blocks;
  expect(blocks.find((block) => block.type === "stats")?.items).toEqual(expect.arrayContaining([
    expect.objectContaining({ label: "Conteúdos analisados", value: 21 }),
    expect.objectContaining({ label: "Conteúdos com título duplicado", value: 20 }),
  ]));
  expect(blocks.find((block) => block.type === "meter")).toMatchObject({ label: "Pontuação geral de SEO" });
  const table = blocks.find((block) => block.type === "table");
  expect(table?.rows).toHaveLength(20);
  expect(table?.rows).toEqual(expect.arrayContaining([
    expect.objectContaining({ title: "Repeated title", collection: "Pages", issues: expect.stringContaining("Conteúdo vazio") }),
  ]));
  expect(text).toContain("Resultado parcial");
  expect(text).toContain("Página: 1 / 2");
  const secondPage = await host.admin.act("/dashboard", "audit_page:all:1", { user: editor, locale: "pt-BR" });
  expect(JSON.stringify(secondPage)).toContain("Página: 2 / 2");
  const filtered = await host.admin.act("/dashboard", "audit_filter:duplicate", { user: editor, locale: "pt-BR" });
  expect(JSON.stringify(filtered)).toContain("Resultados no filtro: 20");
  const noImages = await host.admin.act("/dashboard", "audit_filter:images", { user: editor, locale: "pt-BR" });
  expect(JSON.stringify(noImages)).toContain("Resultados no filtro: 0");
  await host.restart();
  const persisted = await host.admin.loadPage("/dashboard", { user: editor, locale: "en" });
  expect(JSON.stringify(persisted)).toContain('"label":"Items analyzed","value":21');
  expect(JSON.stringify(persisted)).toContain("Partial result");
});

it("validates settings, limits access, persists schema choices and schedules bounded audits", async () => {
  host = await createPluginRuntimeTestHost();
  const admin = await host.fixtures.user({ email: "settings-admin@example.com", role: "admin" });
  const editor = await host.fixtures.user({ email: "settings-editor@example.com", role: "editor" });
  await host.fixtures.collection({ slug: "pages", label: "Pages", hasSeo: true, fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "sample", data: { title: "Saved title" }, authorId: editor.id });
  expect(host.manifest.admin?.pages).toEqual([{ path: "/dashboard", label: "SEO Orclick", icon: "search" }]);
  const page = await host.admin.loadPage("/dashboard", { user: admin, locale: "en" });
  expect(page).toMatchObject({ blocks: [{ type: "tab", panels: [
    { label: "SEO audit" }, { label: "Structured Data" }, { label: "Settings" }, { label: "Guide" },
  ] }] });
  const denied = await host.admin.submit("/dashboard", "save_schema_settings", { name: "Forbidden" }, { user: editor, blockId: "orclick_schema" });
  expect(JSON.stringify(denied)).toContain("Only administrators");
  const invalid = await host.admin.submit("/dashboard", "save_schema_settings", { url: "javascript:alert(1)" }, { user: admin, blockId: "orclick_schema" });
  expect(JSON.stringify(invalid)).toContain("Check the HTTP(S) URLs");
  const organization = await host.admin.submit("/dashboard", "save_schema_settings", { name: "Orclick" }, { user: admin, blockId: "orclick_schema" });
  expect(organization).toMatchObject({ blocks: [{ default_tab: 1 }] });
  const saved = await host.admin.submit("/dashboard", "save_settings", { dailyAudit: true, wordsMin: 10, collections: "pages" }, { user: admin, blockId: "orclick_settings" });
  expect(saved).toMatchObject({ blocks: [{ default_tab: 2 }] });
  expect(JSON.stringify(saved)).toContain('"initial_value":"Orclick"');
  expect(JSON.stringify(saved)).toContain("Settings saved");
  expect(await host.inspect.scheduledTasks()).toHaveLength(1);
  const forEditor = await host.admin.loadPage("/dashboard", { user: editor, locale: "pt-BR" });
  const tabs = forEditor.blocks[0];
  if (tabs.type !== "tab") throw new Error("Missing guide tab");
  const guide = tabs.panels[3].blocks;
  expect(guide.find((block) => block.type === "banner")).toMatchObject({ title: "Primeiros passos" });
  expect(guide.filter((block) => block.type === "table")).toHaveLength(2);
  const scoreTable = guide.filter((block) => block.type === "table").find((block) => block.page_action_id === "guide_score");
  expect(scoreTable?.rows).toHaveLength(12);
  expect(scoreTable?.rows).toContainEqual({ check: "Conteúdo", baseWeight: "11,11 pts", keywordWeight: "8,33 pts", target: "Pelo menos 10 palavras no conteúdo." });
  expect(scoreTable?.rows).toContainEqual(expect.objectContaining({ check: "Palavra-chave no título", baseWeight: "—" }));
  expect(guide.filter((block) => block.type === "accordion")).toHaveLength(4);

  const schema = await host.admin.submitEditorPanel("seo-analyzer", "pages", entry.id, "save_schema", { pageType: "AboutPage", articleType: "none" }, { user: editor, blockId: "entry_schema" });
  expect(JSON.stringify(schema)).toContain('"initial_value":"AboutPage"');
  const draft = await host.admin.captureEditorDraft("pages", entry.id, { title: "Unsaved title" });
  const analyzed = await host.admin.actEditorPanel("seo-analyzer", "pages", entry.id, "analyze_draft", { user: editor, draft });
  expect(JSON.stringify(analyzed)).toContain("Unsaved title");
  expect((await host.inspect.content.get("pages", entry.id))?.data.title).toBe("Saved title");

  await host.transport.invokeHook("cron", { name: "daily-seo-audit" });
  const widget = await host.admin.loadWidget("audit-summary", { user: editor });
  expect(JSON.stringify(widget)).toContain("Items analyzed: 1");
  const details = await host.admin.act("/dashboard", "audit_detail:low:0", { user: editor, value: `pages:${entry.id}` });
  expect(JSON.stringify(details)).toContain("Heading hierarchy");
  expect(JSON.stringify(details)).toContain("Open in editor");
  expect(JSON.stringify(details)).toContain("audit_page:low:0");
});

it("keeps all MCP routes private and validates content identity", async () => {
  host = await createPluginRuntimeTestHost();
  const editor = await host.fixtures.user({ email: "mcp-editor@example.com", role: "editor" });
  await host.fixtures.collection({ slug: "pages", label: "Pages", hasSeo: true, fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "sample", data: { title: "Example" }, authorId: editor.id });
  expect(host.manifest.mcp?.tools).toHaveLength(4);
  expect(host.manifest.allowedHosts).toEqual([]);
  for (const route of ["api/analyze", "api/suggest", "api/audit", "api/report"]) {
    expect((await host.actions.routes.request(route, { method: "POST", body: {} })).ok).toBe(false);
    const response = await host.actions.routes.request(route, { method: "POST", headers: { "X-EmDash-Request": "1" }, body: { collection: "pages", id: entry.id }, user: editor });
    expect(response.status, `${route}: ${await response.clone().text()}`).toBe(200);
  }
  const invalid = await host.actions.routes.request("api/analyze", { method: "POST", headers: { "X-EmDash-Request": "1" }, user: editor, body: { collection: "not_a_collection", id: entry.id } });
  expect(await invalid.json()).toMatchObject({ data: { ok: false, error: "ENTRY_NOT_FOUND" } });
});

it("associates a page with a selected branch and handles removed branches", async () => {
  host = await createPluginRuntimeTestHost({ site: { url: "https://site.example" } });
  const editor = await host.fixtures.user({ email: "branch-editor@example.com", role: "editor" });
  const branches = [
    { id: "11111111-1111-4111-8111-111111111111", name: "Centro", organizationType: "LocalBusiness" },
    { id: "22222222-2222-4222-8222-222222222222", name: "Batel", organizationType: "LocalBusiness" },
  ];
  await host.fixtures.plugin.setting("orclick:settings", { name: "Grupo", singleLocation: false, branches });
  await host.fixtures.collection({ slug: "pages", label: "Pages", fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "sample", data: { title: "Example" }, authorId: editor.id });
  const ui = { user: editor, locale: "pt-BR", blockId: "entry_schema" };
  const panel = await host.admin.loadEditorPanel("seo-analyzer", "pages", entry.id, ui);
  expect(JSON.stringify(panel)).toContain("Filial desta página");
  expect(JSON.stringify(panel)).toContain("Batel");
  const saved = await host.admin.submitEditorPanel("seo-analyzer", "pages", entry.id, "save_schema", { pageType: "WebPage", branchId: branches[0].id }, ui);
  expect(JSON.stringify(saved)).toContain(`"initial_value":"${branches[0].id}"`);
  const invalid = await host.admin.submitEditorPanel("seo-analyzer", "pages", entry.id, "save_schema", { pageType: "WebPage", branchId: "missing" }, ui);
  expect(JSON.stringify(invalid)).toContain("Confira");
  expect((await host.actions.content.publish("pages", entry.id)).success).toBe(true);
  const page = { kind: "content", pageType: "website", url: "https://site.example/sample", path: "/sample", title: "Example", canonical: null, description: null, image: null, siteName: "Grupo", locale: "pt-BR", preview: false, content: { collection: "pages", id: entry.id, slug: "sample" } };
  const result = JSON.stringify(await host.transport.invokeHook("page:metadata", { page }));
  expect(result).toContain(`"about":{"@id":"https://site.example/#branch-${branches[0].id}"}`);
  expect(result).toContain("Centro");
  expect(result).not.toContain("Batel");
  await host.fixtures.plugin.setting("orclick:settings", { name: "Grupo", singleLocation: false, branches: [branches[1]] });
  const removed = JSON.stringify(await host.transport.invokeHook("page:metadata", { page }));
  expect(removed).not.toContain(branches[0].id);
  expect(removed).not.toContain("Batel");
  const removedPanel = await host.admin.loadEditorPanel("seo-analyzer", "pages", entry.id, ui);
  expect(JSON.stringify(removedPanel)).toContain("Filial removida");
});

it("manages branches in multi-location mode and publishes linked branch nodes", async () => {
  host = await createPluginRuntimeTestHost({ site: { url: "https://site.example" } });
  const admin = await host.fixtures.user({ email: "locations-admin@example.com", role: "admin" });
  const ui = { user: admin, locale: "pt-BR" };
  await host.fixtures.plugin.setting("orclick:settings", { name: "Grupo Orclick" });
  const initial = await host.admin.loadPage("/dashboard", ui);
  expect(JSON.stringify(initial)).toContain("Esta empresa possui apenas uma filial/sede?");
  expect(JSON.stringify(initial)).not.toContain("add_branch");

  const multiple = await host.admin.act("/dashboard", "use_multiple_locations", ui);
  expect(JSON.stringify(multiple)).toContain("Adicionar filial");
  const editing = await host.admin.act("/dashboard", "add_branch", ui);
  const tabs = editing.blocks[0];
  if (tabs.type !== "tab") throw new Error("Missing structured data tab");
  const form = tabs.panels[1].blocks.find((block) => block.type === "form");
  expect(form?.submit.action_id).toBe("save_branch");
  const blockId = form?.block_id;
  const data = { name: "Filial Centro", organizationType: "Restaurant", addressLocality: "Curitiba" };
  const invalid = await host.admin.submit("/dashboard", "save_branch", { ...data, url: "javascript:alert(1)" }, { ...ui, blockId });
  expect(JSON.stringify(invalid)).toContain("Confira as URLs HTTP(S)");
  const values = { ...data, url: "https://site.example/centro", telephone: "+55 41 3333-0000" };
  await host.admin.submit("/dashboard", "save_branch", values, { ...ui, blockId });
  const repeated = await host.admin.submit("/dashboard", "save_branch", values, { ...ui, blockId });
  const table = repeated.blocks[0];
  if (table.type !== "tab") throw new Error("Missing structured data tab");
  const branches = table.panels[1].blocks.find((block) => block.type === "table");
  expect(branches?.rows).toHaveLength(1);
  const branchId = blockId?.split(":").at(-1);

  await host.fixtures.collection({ slug: "pages", label: "Pages", fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "sample", data: { title: "Example" } });
  expect((await host.actions.content.publish("pages", entry.id)).success).toBe(true);
  const page = {
    kind: "content", pageType: "website", url: "https://site.example/sample", path: "/sample", title: "Example",
    canonical: null, description: null, image: null, locale: "pt-BR", preview: false,
    content: { collection: "pages", id: entry.id, slug: "sample" },
  };
  const branchRef = { "@id": `https://site.example/#branch-${branchId}` };
  const graph = await host.transport.invokeHook("page:metadata", { page });
  expect(graph).toMatchObject([{ kind: "jsonld", graph: { "@graph": expect.arrayContaining([
    expect.objectContaining({ name: "Grupo Orclick", subOrganization: [branchRef] }),
    expect.objectContaining({ ...branchRef, "@type": "Restaurant", name: "Filial Centro", address: { "@type": "PostalAddress", addressLocality: "Curitiba" },
      parentOrganization: { "@id": "https://site.example/#organization" } }),
  ]) } }]);

  const edit = await host.admin.act("/dashboard", "edit_branch", { ...ui, value: branchId });
  expect(JSON.stringify(edit)).toContain(`orclick_branch:edit:${branchId}`);
  await host.admin.submit("/dashboard", "save_branch", { ...values, name: "Filial Centro Histórico" }, {
    ...ui, blockId: `orclick_branch:edit:${branchId}`,
  });
  expect(JSON.stringify(await host.transport.invokeHook("page:metadata", { page }))).toContain("Filial Centro Histórico");
  await host.admin.act("/dashboard", "use_single_location", ui);
  expect(JSON.stringify(await host.transport.invokeHook("page:metadata", { page }))).not.toContain(branchRef["@id"]);
  const restored = await host.admin.act("/dashboard", "use_multiple_locations", ui);
  expect(JSON.stringify(restored)).toContain("Filial Centro Histórico");
  await host.admin.act("/dashboard", "remove_branch", { ...ui, value: branchId });
  expect(JSON.stringify(await host.transport.invokeHook("page:metadata", { page }))).not.toContain(branchRef["@id"]);
});

it("uses the published revision for metadata and excludes drafts, previews and noindex", async () => {
  host = await createPluginRuntimeTestHost({ site: { url: "https://site.example" } });
  await host.fixtures.collection({ slug: "posts", label: "Posts", hasSeo: true, fields: [
    { slug: "title", label: "Title", type: "string" },
    { slug: "content", label: "Body", type: "portableText" },
  ] });
  const faq = (question: string) => [
    { _type: "block", _key: "heading", style: "h2", children: [{ _type: "span", _key: "a", text: question, marks: [] }], markDefs: [] },
    { _type: "block", _key: "answer", style: "normal", children: [{ _type: "span", _key: "b", text: "Answer.", marks: [] }], markDefs: [] },
  ];
  const entry = await host.fixtures.content("posts", { slug: "sample", data: { title: "Example", content: faq("Public question?") } });
  const page = {
    kind: "content", pageType: "article", url: "https://site.example/posts/sample",
    path: "/posts/sample", title: "Example", canonical: null, description: null, image: null, siteName: "Example", locale: "en", preview: false,
    content: { collection: "posts", id: entry.id, slug: "sample" },
  };
  expect(await host.transport.invokeHook("page:metadata", { page })).toBeNull();
  expect((await host.actions.content.publish("posts", entry.id)).success).toBe(true);
  expect((await host.actions.content.update("posts", entry.id, { data: { content: faq("Private changed question?") } })).success).toBe(true);
  const metadata = JSON.stringify(await host.transport.invokeHook("page:metadata", { page }));
  expect(metadata).toContain("BlogPosting");
  expect(metadata).toContain("Public question?");
  expect(metadata).not.toContain("Private changed question?");
  expect(await host.transport.invokeHook("page:metadata", { page: { ...page, preview: true } })).toBeNull();
  expect(await host.transport.invokeHook("page:metadata", { page: { ...page, seo: { robots: "noindex, nofollow" } } })).toBeNull();
  await host.fixtures.plugin.setting("orclick:settings", { defaultRobots: "noindex, follow" });
  expect(await host.transport.invokeHook("page:metadata", { page })).toEqual([
    { kind: "meta", name: "robots", content: "noindex, follow" },
  ]);
});

it("applies the optional publication policy to the effective draft", async () => {
  host = await createPluginRuntimeTestHost();
  await host.fixtures.collection({ slug: "pages", label: "Pages", hasSeo: true, fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "sample", data: { title: "Brief" } });
  await host.fixtures.plugin.setting("orclick:settings", { publishMinimum: 100 });
  expect(await host.actions.content.publish("pages", entry.id)).toMatchObject({ success: false, error: { code: "PUBLISH_REJECTED" } });
  await host.fixtures.plugin.setting("orclick:settings", { publishMinimum: 0 });
  expect((await host.actions.content.publish("pages", entry.id)).success).toBe(true);
});

it("configures structured social profiles directly inside head office and branch forms", async () => {
  host = await createPluginRuntimeTestHost({ site: { url: "https://site.example" } });
  const admin = await host.fixtures.user({ email: "social-admin@example.com", role: "admin" });
  const ui = { user: admin, locale: "pt-BR" };
  await host.fixtures.plugin.setting("orclick:settings", { name: "Grupo Orclick", singleLocation: false });
  const editing = await host.admin.act("/dashboard", "add_branch", ui);
  const tabs = editing.blocks[0];
  if (tabs.type !== "tab") throw new Error("Missing structured data tab");
  const branchForm = tabs.panels[1].blocks.find((block) => block.type === "form");
  expect(branchForm?.fields.some((f) => f.action_id === "socialTwitter")).toBe(true);
  expect(branchForm?.fields.some((f) => f.action_id === "socialInstagram")).toBe(true);
  const blockId = branchForm?.block_id;
  await host.admin.submit("/dashboard", "save_branch", {
    name: "Filial Curitiba",
    organizationType: "LocalBusiness",
    socialTwitter: "@curitibaoma",
    socialInstagram: "https://www.instagram.com/curitibaoma",
    socialYouTube: "@CuritibaOma",
  }, { ...ui, blockId });

  await host.fixtures.collection({ slug: "pages", label: "Pages", fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "sample", data: { title: "Example" } });
  expect((await host.actions.content.publish("pages", entry.id)).success).toBe(true);
  const graph = await host.transport.invokeHook("page:metadata", {
    page: {
      kind: "content", pageType: "website", url: "https://site.example/sample",
      path: "/sample", title: "Example", canonical: null, description: null, image: null,
      locale: "pt-BR", preview: false, content: { collection: "pages", id: entry.id, slug: "sample" },
    },
  });
  expect(graph).toMatchObject([{ kind: "jsonld", graph: { "@graph": expect.arrayContaining([
    expect.objectContaining({
      name: "Filial Curitiba",
      sameAs: [
        "https://x.com/curitibaoma",
        "https://www.instagram.com/curitibaoma",
        "https://www.youtube.com/@CuritibaOma",
      ],
    }),
  ]) } }]);
});

it("reads and saves settings and branch social profiles via the React admin JSON routes", async () => {
  host = await createPluginRuntimeTestHost({ site: { url: "https://site.example" } });
  const admin = await host.fixtures.user({ email: "react-admin@example.com", role: "admin" });
  const editor = await host.fixtures.user({ email: "react-editor@example.com", role: "editor" });
  const readRes = await host.actions.routes.request("api/settings/read", {
    method: "POST",
    headers: { "X-EmDash-Request": "1" },
    body: { locale: "pt-BR" },
    user: admin,
  });
  expect(readRes.status).toBe(200);
  expect(await readRes.json()).toMatchObject({ data: { ok: true, canConfigure: true, locale: "pt-BR" } });

  const deniedSave = await host.actions.routes.request("api/settings/save", {
    method: "POST",
    headers: { "X-EmDash-Request": "1" },
    body: { action: "use_multiple_locations", locale: "pt-BR" },
    user: editor,
  });
  expect(await deniedSave.json()).toMatchObject({ data: { ok: false } });

  const tracking = await host.actions.routes.request("api/settings/save", {
    method: "POST", headers: { "X-EmDash-Request": "1" }, user: admin,
    body: { action: "save_settings", values: { gtmId: "GTM-ABC123", rybbitSiteId: "site-123", rybbitUrl: "https://analytics.example" } },
  });
  expect(await tracking.json()).toMatchObject({ data: { ok: true, settings: { gtmId: "GTM-ABC123", rybbitSiteId: "site-123", rybbitUrl: "https://analytics.example" } } });
  const badTracking = await host.actions.routes.request("api/settings/save", {
    method: "POST", headers: { "X-EmDash-Request": "1" }, user: admin,
    body: { action: "save_settings", values: { gtmId: "invalid", rybbitUrl: "javascript:alert(1)" } },
  });
  expect(await badTracking.json()).toMatchObject({ data: { ok: false } });

  await host.actions.routes.request("api/settings/save", {
    method: "POST",
    headers: { "X-EmDash-Request": "1" },
    body: { action: "use_multiple_locations", locale: "pt-BR" },
    user: admin,
  });
  const savedBranch = await host.actions.routes.request("api/settings/save", {
    method: "POST",
    headers: { "X-EmDash-Request": "1" },
    body: { action: "save_branch", locale: "pt-BR", values: { name: "Filial Batel", organizationType: "LocalBusiness", socialInstagram: "@casadaoma.batel" } },
    user: admin,
  });
  const branchPayload = (await savedBranch.json()) as { data: { ok: boolean; settings: { branches: Array<{ id: string; sameAs: string }> } } };
  expect(branchPayload.data.ok).toBe(true);
  expect(branchPayload.data.settings.branches[0].sameAs).toBe("https://www.instagram.com/casadaoma.batel");
});

it("saves multiple phones, emails, and WhatsApp contacts per unit and emits them in JSON-LD", async () => {
  host = await createPluginRuntimeTestHost({ site: { url: "https://site.example" } });
  const admin = await host.fixtures.user({ email: "contacts-admin@example.com", role: "admin" });
  const saveRes = await host.actions.routes.request("api/settings/save", {
    method: "POST",
    headers: { "X-EmDash-Request": "1" },
    body: {
      action: "save_schema_settings",
      locale: "pt-BR",
      values: {
        name: "Casa da Oma",
        contacts: [
          { id: "p1", type: "telephone", value: "+55 41 3333-0000", label: "Matriz" },
          { id: "e1", type: "email", value: "contato@casadaoma.com", label: "Comercial" },
          { id: "w1", type: "whatsapp", value: "+55 41 99999-1111" },
        ],
      },
    },
    user: admin,
  });
  expect((await saveRes.json()).data.ok).toBe(true);
  await host.fixtures.collection({ slug: "pages", label: "Pages", fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "contato", data: { title: "Contato" } });
  expect((await host.actions.content.publish("pages", entry.id)).success).toBe(true);
  const graph = await host.transport.invokeHook("page:metadata", {
    page: {
      kind: "content", pageType: "website", url: "https://site.example/contato",
      path: "/contato", title: "Contato", canonical: null, description: null, image: null,
      locale: "pt-BR", preview: false, content: { collection: "pages", id: entry.id, slug: "contato" },
    },
  });
  expect(graph).toMatchObject([{ kind: "jsonld", graph: { "@graph": expect.arrayContaining([
    expect.objectContaining({
      name: "Casa da Oma",
      contactPoint: expect.arrayContaining([
        expect.objectContaining({ telephone: "+55 41 3333-0000", contactType: "Matriz" }),
        expect.objectContaining({ email: "contato@casadaoma.com", contactType: "Comercial" }),
        expect.objectContaining({ telephone: "+55 41 99999-1111", contactType: "WhatsApp", url: "https://wa.me/5541999991111" }),
      ]),
    }),
  ]) } }]);
});

it("loads, saves schema, and analyzes live drafts via api/editor/analyze for trusted React panels", async () => {
  host = await createPluginRuntimeTestHost();
  const author = await host.fixtures.user({ email: "panel-author@example.com", role: "author" });
  const outsider = await host.fixtures.user({ email: "panel-outsider@example.com", role: "author" });
  await host.fixtures.collection({ slug: "pages", label: "Pages", fields: [{ slug: "title", label: "Title", type: "string" }] });
  const entry = await host.fixtures.content("pages", { slug: "sample", data: { title: "Saved" }, authorId: author.id });

  const loadRes = await host.actions.routes.request("api/editor/analyze", {
    method: "POST",
    headers: { "X-EmDash-Request": "1" },
    body: { collection: "pages", id: entry.id, locale: "en", interaction: { type: "panel_load" } },
    user: author,
  });
  expect(loadRes.status).toBe(200);
  const loadJson = await loadRes.json();
  expect(JSON.stringify(loadJson)).toContain("SEO score");

  const liveRes = await host.actions.routes.request("api/editor/analyze", {
    method: "POST",
    headers: { "X-EmDash-Request": "1" },
    body: {
      collection: "pages",
      id: entry.id,
      locale: "en",
      interaction: { type: "block_action", action_id: "analyze_live_draft", value: { title: "Unsaved live editor title" } },
    },
    user: author,
  });
  expect(JSON.stringify(await liveRes.json())).toContain("Unsaved live editor title");

  const outsiderRes = await host.actions.routes.request("api/editor/analyze", {
    method: "POST",
    headers: { "X-EmDash-Request": "1" },
    body: { collection: "pages", id: entry.id, locale: "en", interaction: { type: "panel_load" } },
    user: outsider,
  });
  expect(JSON.stringify(await outsiderRes.json())).toContain("The content could not be loaded.");
});
