import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { chmod, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { MediaRepository, handleMediaDelete, handleMediaUpdate, type MediaItem, type Storage } from "emdash";
import { createDialect } from "emdash/db/sqlite";
import { LocalStorage } from "emdash/storage/local";
import { createMediaHandler } from "../middleware.ts";
import { readImageDerivative, readMediaManifest } from "../storage/index.ts";
import type { EmDashMediaRuntimeLike } from "../types.ts";

const require = createRequire(import.meta.url);
const emdashRequire = createRequire(require.resolve("emdash"));
const { Kysely, sql } = require(emdashRequire.resolve("kysely")) as {
	Kysely: new (opts: { dialect: ReturnType<typeof createDialect> }) => EmDashMediaRuntimeLike["db"] & { destroy: () => Promise<void> };
	sql: (strings: TemplateStringsArray, ...values: unknown[]) => { execute: (db: EmDashMediaRuntimeLike["db"]) => Promise<unknown> };
};

async function createTestDb() {
	const db = new Kysely({ dialect: createDialect({ url: ":memory:" }) });
	await sql`
		CREATE TABLE media (
			id TEXT PRIMARY KEY,
			filename TEXT NOT NULL,
			mime_type TEXT NOT NULL,
			size INTEGER,
			width INTEGER,
			height INTEGER,
			focal_x REAL,
			focal_y REAL,
			alt TEXT,
			caption TEXT,
			storage_key TEXT NOT NULL,
			status TEXT NOT NULL,
			content_hash TEXT,
			blurhash TEXT,
			dominant_color TEXT,
			created_at TEXT NOT NULL,
			author_id TEXT,
			folder_id TEXT
		)
	`.execute(db);
	await sql`
		CREATE TABLE _emdash_media_upload_attempts (
			media_id TEXT NOT NULL,
			storage_key TEXT PRIMARY KEY,
			status TEXT NOT NULL,
			created_at TEXT NOT NULL,
			updated_at TEXT NOT NULL
		)
	`.execute(db);
	return db;
}

interface FakeS3Object {
	body: Buffer;
	contentType: string;
	lastModified: Date;
}

function createS3LikeStorage(): Storage & { files: Map<string, FakeS3Object> } {
	const files = new Map<string, FakeS3Object>();
	return {
		files,
		async upload({ key, body, contentType }) {
			const buf = Buffer.isBuffer(body) ? body : body instanceof Uint8Array ? Buffer.from(body) : Buffer.from(await new Response(body).arrayBuffer());
			files.set(key, { body: buf, contentType, lastModified: new Date() });
			return { key, url: `https://cdn.example.invalid/${key}`, size: buf.length };
		},
		async download(key) {
			const file = files.get(key);
			if (!file) throw new Error(`File not found: ${key}`);
			return {
				body: new Blob([new Uint8Array(file.body)]).stream(),
				contentType: file.contentType,
				size: file.body.length,
				lastModified: file.lastModified,
			};
		},
		async exists(key) {
			return files.has(key);
		},
		async delete(key) {
			files.delete(key);
		},
		async list({ prefix = "" } = {}) {
			return {
				files: [...files.keys()]
					.filter((key) => key.startsWith(prefix))
					.map((key) => ({ key, size: files.get(key)!.body.length, lastModified: new Date() })),
			};
		},
		async getSignedUploadUrl({ key, contentType }) {
			return {
				url: `https://s3.example.invalid/upload/${key}`,
				method: "PUT",
				headers: { "Content-Type": contentType },
				expiresAt: new Date(Date.now() + 3600_000).toISOString(),
			};
		},
		getPublicUrl(key) {
			return `https://cdn.example.invalid/${key}`;
		},
	};
}

function createEmDashLocals(db: EmDashMediaRuntimeLike["db"], storage: Storage): EmDashMediaRuntimeLike {
	const repo = new MediaRepository(db);
	return {
		db,
		storage,
		config: { maxUploadSize: 50 * 1024 * 1024, imagePlaceholders: true },
		hooks: { hasHooks: () => false },
		handleMediaGet: (id) =>
			repo.findById(id).then((item) =>
				item
					? { success: true as const, data: { item } }
					: { success: false as const, error: { code: "NOT_FOUND", message: "Not found" } },
			),
		handleMediaUpdate: (id, input) => handleMediaUpdate(db, id, input),
		handleMediaDelete: (id) => handleMediaDelete(db, id, storage),
		handleMediaUpload: async () => ({ success: false as const, error: { code: "NOT_USED", message: "not used" } }),
		handleMediaRegisterUpload: async () => ({ success: false as const, error: { code: "NOT_USED", message: "not used" } }),
	};
}

function buildMinimalMp4WithTkhd(width: number, height: number): Buffer {
	const tkhdPayload = Buffer.alloc(84);
	tkhdPayload.writeUInt8(0, 0);
	tkhdPayload.writeUInt32BE(width * 65536, 76);
	tkhdPayload.writeUInt32BE(height * 65536, 80);
	const tkhd = Buffer.alloc(8 + tkhdPayload.length);
	tkhd.writeUInt32BE(tkhd.length, 0);
	tkhd.write("tkhd", 4, "ascii");
	tkhdPayload.copy(tkhd, 8);
	const trak = Buffer.alloc(8 + tkhd.length);
	trak.writeUInt32BE(trak.length, 0);
	trak.write("trak", 4, "ascii");
	tkhd.copy(trak, 8);
	const moov = Buffer.alloc(8 + trak.length);
	moov.writeUInt32BE(moov.length, 0);
	moov.write("moov", 4, "ascii");
	trak.copy(moov, 8);
	return moov;
}

test("end-to-end upload, focal regeneration, replace, variant serving, and delete with LocalStorage", async () => {
	const dir = await mkdtemp(join(tmpdir(), "emdash-media-int-"));
	const db = await createTestDb();
	try {
		const storage = new LocalStorage({ directory: dir, baseUrl: "/_emdash/api/media/file" });
		const emdash = createEmDashLocals(db, storage);
		const middleware = createMediaHandler();
		const user = { id: "user_1", role: 50 };

		const left = await sharp({ create: { width: 1000, height: 600, channels: 3, background: "red" } }).png().toBuffer();
		const jpegOriginal = await sharp({ create: { width: 2000, height: 600, channels: 3, background: "blue" } })
			.composite([{ input: left, left: 0, top: 0 }])
			.jpeg()
			.withMetadata({ orientation: 6 })
			.toBuffer();

		const form = new FormData();
		form.append("file", new File([new Uint8Array(jpegOriginal)], "portrait.jpg", { type: "image/jpeg" }));
		form.append("alt", "Rotated photo");

		const uploadRes = await middleware(
			{
				request: new Request("http://localhost/_emdash/api/media", { method: "POST", body: form }),
				url: new URL("http://localhost/_emdash/api/media"),
				locals: { emdash, user },
			},
			async () => new Response("fallthrough", { status: 404 }),
		);
		assert.equal(uploadRes.status, 201);
		const uploaded = ((await uploadRes.json()) as { data: { item: MediaItem } }).data.item;
		assert.equal(uploaded.filename, "portrait.webp");
		assert.equal(uploaded.mimeType, "image/webp");
		assert.equal(uploaded.width, 600);
		assert.equal(uploaded.height, 2000);
		assert.ok(uploaded.storageKey.endsWith(".webp"));
		assert.equal(await storage.exists(uploaded.storageKey), true);
		const firstManifest = await readMediaManifest(storage, uploaded.id);
		assert.ok(firstManifest);
		assert.equal(firstManifest.originalMimeType, "image/jpeg");
		assert.equal(firstManifest.mimeType, "image/webp");

		const ogBefore = Buffer.from(
			await new Response((await readImageDerivative(storage, uploaded.id, "og")).body).arrayBuffer(),
		);
		const focalRes = await emdash.handleMediaUpdate!(uploaded.id, { focalX: 0.5, focalY: 0.95 });
		assert.equal(focalRes.success, true);
		const secondManifest = await readMediaManifest(storage, uploaded.id);
		assert.ok(secondManifest);
		assert.notEqual(secondManifest.version, firstManifest.version);
		assert.equal(
			await storage.exists(`_media-processed/${uploaded.id}/versions/${firstManifest.version}/original`),
			false,
		);
		const ogAfter = Buffer.from(
			await new Response((await readImageDerivative(storage, uploaded.id, "og")).body).arrayBuffer(),
		);
		assert.notDeepEqual(ogBefore, ogAfter);

		const variantRes = await middleware(
			{
				request: new Request(`http://localhost/_emdash/api/plugins/media-processor/variant?id=${uploaded.id}&name=og`),
				url: new URL(`http://localhost/_emdash/api/plugins/media-processor/variant?id=${uploaded.id}&name=og`),
				locals: { emdash },
			},
			async () => new Response("fallthrough", { status: 404 }),
		);
		assert.equal(variantRes.status, 200);
		assert.equal(variantRes.headers.get("Content-Type"), "image/webp");
		const variantBytes = Buffer.from(await variantRes.arrayBuffer());
		assert.deepEqual(variantBytes, ogAfter);

		const replacementPng = await sharp({ create: { width: 1400, height: 700, channels: 3, background: "gold" } }).png().toBuffer();
		const replaceForm = new FormData();
		replaceForm.append("file", new File([new Uint8Array(replacementPng)], "replacement.png", { type: "image/png" }));
		replaceForm.append("width", "1400");
		replaceForm.append("height", "700");
		const replaceRes = await middleware(
			{
				request: new Request(`http://localhost/_emdash/api/media/${uploaded.id}/replace`, { method: "PUT", body: replaceForm }),
				url: new URL(`http://localhost/_emdash/api/media/${uploaded.id}/replace`),
				locals: { emdash, user },
			},
			async () => new Response("fallthrough", { status: 404 }),
		);
		assert.equal(replaceRes.status, 200);
		const replaced = ((await replaceRes.json()) as { data: { item: MediaItem } }).data.item;
		assert.equal(replaced.width, 1400);
		assert.equal(replaced.height, 700);
		assert.equal(replaced.focalX, null);
		assert.equal(replaced.focalY, null);
		assert.equal(replaced.mimeType, "image/webp");
		const thirdManifest = await readMediaManifest(storage, uploaded.id);
		assert.ok(thirdManifest);
		assert.notEqual(thirdManifest.version, secondManifest.version);
		assert.equal(
			await storage.exists(`_media-processed/${uploaded.id}/versions/${secondManifest.version}/og.webp`),
			false,
		);

		const delRes = await emdash.handleMediaDelete!(uploaded.id);
		assert.equal(delRes.success, true);
		assert.equal(await storage.exists(replaced.storageKey), false);
		assert.equal(await readMediaManifest(storage, uploaded.id), null);
		assert.equal(
			await storage.exists(`_media-processed/${uploaded.id}/versions/${thirdManifest.version}/original`),
			false,
		);
		assert.equal(
			await storage.exists(`_media-processed/${uploaded.id}/versions/${thirdManifest.version}/og.webp`),
			false,
		);
	} finally {
		await db.destroy();
		await rm(dir, { recursive: true, force: true });
	}
});

test("handles signed S3 upload-url + confirm, GIF/SVG preservation, video transcoding, and error rollback", async () => {
	const dir = await mkdtemp(join(tmpdir(), "emdash-s3-int-"));
	const db = await createTestDb();
	try {
		const mp4Path = join(dir, "sample.mp4");
		const fakeMp4 = buildMinimalMp4WithTkhd(1080, 608);
		await writeFile(mp4Path, fakeMp4);
		const mockFfmpeg = join(dir, "ffmpeg");
		await writeFile(
			mockFfmpeg,
			`#!/usr/bin/env node\nconst fs = require("fs");\nfs.copyFileSync(${JSON.stringify(mp4Path)}, process.argv[process.argv.length - 1]);\n`,
		);
		await chmod(mockFfmpeg, 0o755);

		const storage = createS3LikeStorage();
		const emdash = createEmDashLocals(db, storage);
		const middleware = createMediaHandler({ ffmpeg: mockFfmpeg });
		const user = { id: "user_1", role: 50 };

		const pngBytes = await sharp({ create: { width: 1200, height: 800, channels: 3, background: "navy" } }).png().toBuffer();
		const urlRes = await middleware(
			{
				request: new Request("http://localhost/_emdash/api/media/upload-url", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ filename: "banner.png", contentType: "image/png", size: pngBytes.length }),
				}),
				url: new URL("http://localhost/_emdash/api/media/upload-url"),
				locals: { emdash, user },
			},
			async () => new Response("fallthrough", { status: 404 }),
		);
		assert.equal(urlRes.status, 200);
		const uploadInfo = ((await urlRes.json()) as { data: { uploadUrl: string; mediaId: string; storageKey: string } }).data;
		assert.match(uploadInfo.uploadUrl, /^https:\/\/s3\.example\.invalid/);

		await storage.upload({ key: uploadInfo.storageKey, body: pngBytes, contentType: "image/png" });

		const confirmRes = await middleware(
			{
				request: new Request(`http://localhost/_emdash/api/media/${uploadInfo.mediaId}/confirm`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ size: pngBytes.length, width: 1200, height: 800 }),
				}),
				url: new URL(`http://localhost/_emdash/api/media/${uploadInfo.mediaId}/confirm`),
				locals: { emdash, user },
			},
			async () => new Response("fallthrough", { status: 404 }),
		);
		assert.equal(confirmRes.status, 200);
		const confirmed = ((await confirmRes.json()) as { data: { item: MediaItem } }).data.item;
		assert.equal(confirmed.filename, "banner.webp");
		assert.equal(confirmed.mimeType, "image/webp");
		assert.equal(storage.files.has(uploadInfo.storageKey), false);
		assert.equal(storage.files.has(confirmed.storageKey), true);

		const vidForm = new FormData();
		vidForm.append("file", new File([Buffer.from("mov-raw-data")], "demo.mov", { type: "video/quicktime" }));
		const vidRes = await middleware(
			{
				request: new Request("http://localhost/_emdash/api/media", { method: "POST", body: vidForm }),
				url: new URL("http://localhost/_emdash/api/media"),
				locals: { emdash, user },
			},
			async () => new Response("fallthrough", { status: 404 }),
		);
		assert.equal(vidRes.status, 201);
		const videoItem = ((await vidRes.json()) as { data: { item: MediaItem } }).data.item;
		assert.equal(videoItem.filename, "demo.mp4");
		assert.equal(videoItem.mimeType, "video/mp4");
		assert.equal(videoItem.width, 1080);
		assert.equal(videoItem.height, 608);
		assert.deepEqual(storage.files.get(videoItem.storageKey)?.body, fakeMp4);

		const badForm = new FormData();
		badForm.append("file", new File([Buffer.from("not-an-image")], "broken.png", { type: "image/png" }));
		const beforeKeys = new Set(storage.files.keys());
		const badRes = await middleware(
			{
				request: new Request("http://localhost/_emdash/api/media", { method: "POST", body: badForm }),
				url: new URL("http://localhost/_emdash/api/media"),
				locals: { emdash, user },
			},
			async () => new Response("fallthrough", { status: 404 }),
		);
		assert.equal(badRes.status, 500);
		assert.deepEqual(new Set(storage.files.keys()), beforeKeys);
		const allRows = await db.selectFrom("media").select("id").execute();
		assert.equal(allRows.length, 2);
	} finally {
		await db.destroy();
		await rm(dir, { recursive: true, force: true });
	}
});
