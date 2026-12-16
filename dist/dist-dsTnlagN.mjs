//#region packages/seo-orclick/dist/index.mjs
/** @type {import("emdash").PluginDescriptor} */
const descriptor = Object.freeze({
	"id": "seo-orclick",
	"displayName": "SEO Orclick",
	"description": "Bilingual SEO audit and structured data for EmDash.",
	"version": "0.1.0",
	"format": "standard",
	"entrypoint": "seo-orclick/sandbox",
	"capabilities": [
		"content:read",
		"content:revisions:read",
		"schema:read",
		"admin.editor-draft:read",
		"hooks.content-policy:register"
	],
	"allowedHosts": [],
	"storage": {},
	"hooks": [
		"page:metadata",
		"plugin:activate",
		"cron",
		"content:beforePublish",
		"content:beforeSchedule"
	],
	"routes": [
		{
			"name": "admin",
			"permission": "content:edit_any"
		},
		{
			"name": "editor/analyze",
			"permission": "content:edit_own"
		},
		{
			"name": "api/editor/analyze",
			"methods": ["POST"],
			"request": { "body": "json" },
			"permission": "content:edit_own"
		},
		{
			"name": "api/analyze",
			"methods": ["POST"],
			"request": { "body": "json" },
			"permission": "content:edit_any"
		},
		{
			"name": "api/suggest",
			"methods": ["POST"],
			"request": { "body": "json" },
			"permission": "content:edit_any"
		},
		{
			"name": "api/audit",
			"methods": ["POST"],
			"request": { "body": "json" },
			"permission": "content:edit_any"
		},
		{
			"name": "api/settings/read",
			"methods": ["POST"],
			"request": { "body": "json" },
			"permission": "content:edit_any"
		},
		{
			"name": "api/settings/save",
			"methods": ["POST"],
			"request": { "body": "json" },
			"permission": "content:edit_any"
		},
		{
			"name": "api/report",
			"methods": ["POST"],
			"request": { "body": "json" },
			"permission": "content:edit_any"
		}
	],
	"mcp": { "tools": [
		{
			"name": "analyzeContentSeo",
			"description": "Analyze SEO and citation readiness for a saved entry.",
			"route": "api/analyze",
			"permission": "content:edit_any",
			"destructive": false,
			"inputSchema": {
				"$schema": "http://json-schema.org/draft-07/schema#",
				"type": "object",
				"properties": {
					"collection": {
						"type": "string",
						"maxLength": 80,
						"pattern": "^[a-z0-9_-]+$"
					},
					"id": {
						"type": "string",
						"maxLength": 80,
						"pattern": "^[a-zA-Z0-9_-]+$"
					}
				},
				"required": ["collection", "id"],
				"additionalProperties": false
			}
		},
		{
			"name": "suggestSeoMetadata",
			"description": "Suggest a title and description for editor review.",
			"route": "api/suggest",
			"permission": "content:edit_any",
			"destructive": false,
			"inputSchema": {
				"$schema": "http://json-schema.org/draft-07/schema#",
				"type": "object",
				"properties": {
					"collection": {
						"type": "string",
						"maxLength": 80,
						"pattern": "^[a-z0-9_-]+$"
					},
					"id": {
						"type": "string",
						"maxLength": 80,
						"pattern": "^[a-zA-Z0-9_-]+$"
					}
				},
				"required": ["collection", "id"],
				"additionalProperties": false
			}
		},
		{
			"name": "runSiteSeoAudit",
			"description": "Analyze a bounded sample and store the report.",
			"route": "api/audit",
			"permission": "content:edit_any",
			"destructive": false,
			"inputSchema": {
				"$schema": "http://json-schema.org/draft-07/schema#",
				"type": "object",
				"properties": {},
				"additionalProperties": false
			}
		},
		{
			"name": "getSeoAuditReport",
			"description": "Read the last stored audit and per-entry checks.",
			"route": "api/report",
			"permission": "content:edit_any",
			"destructive": false,
			"inputSchema": {
				"$schema": "http://json-schema.org/draft-07/schema#",
				"type": "object",
				"properties": {},
				"additionalProperties": false
			}
		}
	] },
	"adminPages": [{
		"path": "/dashboard",
		"label": "SEO Orclick",
		"icon": "search"
	}],
	"adminWidgets": [{
		"id": "audit-summary",
		"title": "SEO Orclick",
		"size": "half"
	}],
	"editorPanels": [{
		"id": "seo-analyzer",
		"title": "SEO Orclick",
		"route": "editor/analyze",
		"order": 10,
		"collections": ["pages", "posts"],
		"draft": { "read": { "fields": [
			"title",
			"excerpt",
			"content",
			"body",
			"featured_image"
		] } }
	}]
});

//#endregion
export { descriptor as t };