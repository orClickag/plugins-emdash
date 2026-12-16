import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import type { Storage } from "emdash";
import { LocalStorage } from "emdash/storage/local";
import {
	deleteMediaDerivatives,
	readImageDerivative,
	readMediaManifest,
	regenerateImageDerivatives,
	saveImageDerivatives,
} from "../storage/index.ts";

interface FakeStoredFile {
	body: Buffer;
	contentType: string;
}

function fakeStorage(): Pick<Storage, "upload" | "download" | "exists" | "list" | "delete"> & { files: Map<string, FakeStoredFile> } {
	const files = new Map<string, FakeStoredFile>();
	return {
		files,
		async upload({ key, body, contentType }) {
			const buf = Buffer.isBuffer(body) ? body : body instanceof Uint8Array ? Buffer.from(body) : Buffer.from(await new Response(body).arrayBuffer());
			files.set(key, { body: buf, contentType });
			return { key, url: `/_emdash/api/media/file/${key}`, size: buf.length };
		},
		async download(key) {
			const file = files.get(key);
			if (!file) throw new Error("Missing object");
			return { body: new Blob([new Uint8Array(file.body)]).stream(), contentType: file.contentType, size: file.body.length };
		},
		async exists(key) {
			return files.has(key);
		},
		async list({ prefix = "" } = {}) {
			return {
				files: [...files.keys()]
					.filter((key) => key.startsWith(prefix))
					.map((key) => ({ key, size: files.get(key)!.body.length, lastModified: new Date() })),
			};
		},
		async delete(key) {
			files.delete(key);
		},
	};
}

test("stores an original, regenerates variants from it, and cleans up old versions", async () => {
	const storage = fakeStorage();
	const original = await sharp({ create: { width: 1600, height: 600, channels: 3, background: "blue" } }).png().toBuffer();
	const first = await saveImageDerivatives(storage, "media_1", original, "image/png");
	const next = await regenerateImageDerivatives(storage, "media_1", { x: 0.1, y: 0.5 });
	assert.notEqual(first.version, next.version);
	assert.deepEqual(storage.files.get(`_media-processed/media_1/versions/${next.version}/original`)?.body, original);
	assert.equal(storage.files.has(`_media-processed/media_1/versions/${first.version}/original`), false);
	const og = await readImageDerivative(storage, "media_1", "og");
	assert.equal((await sharp(Buffer.from(await new Response(og.body).arrayBuffer())).metadata()).width, 1200);
});

test("deletes all derivatives cleanly on real LocalStorage", async () => {
	const dir = await mkdtemp(join(tmpdir(), "emdash-local-storage-"));
	try {
		const storage = new LocalStorage({ directory: dir, baseUrl: "/_emdash/api/media/file" });
		const original = await sharp({ create: { width: 1400, height: 800, channels: 3, background: "teal" } }).png().toBuffer();
		const first = await saveImageDerivatives(storage, "media_local", original, "image/png");
		assert.equal(await storage.exists(`_media-processed/media_local/versions/${first.version}/og.webp`), true);
		await deleteMediaDerivatives(storage, "media_local");
		assert.equal(await readMediaManifest(storage, "media_local"), null);
		assert.equal(await storage.exists(`_media-processed/media_local/versions/${first.version}/original`), false);
		assert.equal(await storage.exists(`_media-processed/media_local/versions/${first.version}/og.webp`), false);
	} finally {
		await rm(dir, { recursive: true, force: true });
	}
});

test("rejects keys that could escape the media namespace", async () => {
	await assert.rejects(readImageDerivative(fakeStorage(), "../other", "main"), /Invalid media ID/);
});
