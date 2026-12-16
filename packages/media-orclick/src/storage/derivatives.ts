import type { Storage } from "emdash";
import { normalizeFocal, processImage } from "../processing/image.ts";
import { normalizeMimeType } from "../processing/mime.ts";
import { processVideoWithMetadata } from "../processing/video.ts";
import type {
	FocalPoint,
	ImageDerivativeName,
	ImageVariantName,
	MediaManifest,
	SaveDerivativesOptions,
} from "../types.ts";

const UUID_RE = /^[a-f0-9-]{36}$/;
const VARIANT_NAMES: readonly ImageVariantName[] = ["xs", "sm", "lg", "xl", "og"];

// Keys are scoped by the CMS media ID, never by a user-supplied filename.
function prefix(id: string): string {
	if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) {
		throw new Error("Invalid media ID");
	}
	return `_media-processed/${id}/`;
}

async function readBytes(storage: Pick<Storage, "download">, key: string): Promise<Buffer> {
	const file = await storage.download(key);
	return Buffer.from(await new Response(file.body).arrayBuffer());
}

function versionKeys(root: string, version: string, kind: "image" | "video" = "image"): string[] {
	const base = `${root}versions/${version}/`;
	const keys = [`${base}original`, `${base}main`];
	if (kind !== "video") {
		for (const name of VARIANT_NAMES) keys.push(`${base}${name}.webp`);
	}
	return keys;
}

async function listAllPrefixKeys(storage: Partial<Pick<Storage, "list">>, prefixPath: string): Promise<string[]> {
	if (typeof storage.list !== "function") return [];
	const keys: string[] = [];
	let cursor: string | undefined;
	do {
		const page = await storage.list({ prefix: prefixPath, limit: 1000, cursor });
		for (const file of page?.files ?? []) {
			if (file?.key) keys.push(file.key);
		}
		cursor = page?.nextCursor;
	} while (cursor);
	return keys;
}

export async function readMediaManifest(
	storage: Pick<Storage, "download"> & Partial<Pick<Storage, "exists">>,
	id: string,
): Promise<MediaManifest | null> {
	const root = prefix(id);
	const manifestKey = `${root}manifest.json`;
	if (typeof storage.exists === "function") {
		const present = await storage.exists(manifestKey);
		if (!present) return null;
	}
	try {
		const manifest = JSON.parse((await readBytes(storage, manifestKey)).toString("utf8")) as MediaManifest;
		if (!manifest || typeof manifest !== "object" || !UUID_RE.test(manifest.version)) {
			throw new Error("Invalid media manifest");
		}
		return manifest;
	} catch (error) {
		if (
			error instanceof Error &&
			(error.message === "Invalid media manifest" || !/not found|missing/i.test(error.message))
		) {
			throw error;
		}
		return null;
	}
}

export async function saveImageDerivativesWithMain(
	storage: Pick<Storage, "upload" | "download" | "delete"> & Partial<Pick<Storage, "exists">>,
	id: string,
	original: Buffer | Uint8Array,
	mimeType: string,
	focal?: FocalPoint | null,
	extra: SaveDerivativesOptions = {},
): Promise<{ manifest: MediaManifest; main: Buffer; variants: Record<ImageVariantName, Buffer> }> {
	const root = prefix(id);
	const resolvedFocal = normalizeFocal(focal);
	const originalMime = normalizeMimeType(mimeType);
	const previousManifest = await readMediaManifest(storage, id).catch(() => null);
	const processed = await processImage(original, originalMime, resolvedFocal);
	const version = crypto.randomUUID();
	const rootVersion = `${root}versions/${version}/`;
	const keys: string[] = [];
	const upload = async (key: string, body: Buffer | Uint8Array, contentType: string, cacheControl?: string) => {
		await storage.upload({ key, body, contentType, ...(cacheControl ? { cacheControl } : {}) });
		keys.push(key);
	};
	try {
		await upload(`${rootVersion}original`, original, originalMime);
		await upload(`${rootVersion}main`, processed.main, processed.mimeType);
		for (const [name, bytes] of Object.entries(processed.variants)) {
			await upload(`${rootVersion}${name}.webp`, bytes, "image/webp");
		}
		const manifest: MediaManifest = {
			kind: "image",
			version,
			originalMimeType: originalMime,
			mimeType: processed.mimeType,
			width: processed.width,
			height: processed.height,
			focal: resolvedFocal,
			...(extra.storageKey ? { storageKey: extra.storageKey } : {}),
		};
		await storage.upload({
			key: `${root}manifest.json`,
			body: Buffer.from(JSON.stringify(manifest)),
			contentType: "application/json",
			cacheControl: "public, max-age=0, must-revalidate",
		});
		if (previousManifest && previousManifest.version !== version) {
			const oldKeys = versionKeys(root, previousManifest.version, previousManifest.kind);
			await Promise.allSettled(oldKeys.map((key) => storage.delete(key)));
		}
		return { manifest, main: processed.main, variants: processed.variants };
	} catch (error) {
		await Promise.allSettled(keys.map((key) => storage.delete(key)));
		throw error;
	}
}

/** Store the original once and publish a complete set of versioned derivatives. */
export async function saveImageDerivatives(
	storage: Pick<Storage, "upload" | "download" | "delete"> & Partial<Pick<Storage, "exists">>,
	id: string,
	original: Buffer | Uint8Array,
	mimeType: string,
	focal?: FocalPoint | null,
	extra: SaveDerivativesOptions = {},
): Promise<MediaManifest> {
	const { manifest } = await saveImageDerivativesWithMain(storage, id, original, mimeType, focal, extra);
	return manifest;
}

/** Regeneration always reads the saved original, not an already compressed variant. */
export async function regenerateImageDerivatives(
	storage: Pick<Storage, "upload" | "download" | "delete"> & Partial<Pick<Storage, "exists">>,
	id: string,
	focal?: FocalPoint | null,
): Promise<MediaManifest> {
	const root = prefix(id);
	const manifest = JSON.parse((await readBytes(storage, `${root}manifest.json`)).toString("utf8")) as MediaManifest;
	if (!UUID_RE.test(manifest.version)) throw new Error("Invalid media manifest");
	if (manifest.kind === "video") {
		throw new Error("Focal regeneration is only supported for images");
	}
	const original = await readBytes(storage, `${root}versions/${manifest.version}/original`);
	return saveImageDerivatives(storage, id, original, manifest.originalMimeType, focal, {
		storageKey: manifest.storageKey,
	});
}

/** Store the original video and transcoded MP4 through the same storage adapter. */
export async function saveVideoDerivativesWithMain(
	storage: Pick<Storage, "upload" | "download" | "delete"> & Partial<Pick<Storage, "exists">>,
	id: string,
	original: Buffer | Uint8Array,
	mimeType: string,
	options: SaveDerivativesOptions = {},
): Promise<{ manifest: MediaManifest; main: Buffer }> {
	const root = prefix(id);
	const originalMime = normalizeMimeType(mimeType);
	const previousManifest = await readMediaManifest(storage, id).catch(() => null);
	const processed = await processVideoWithMetadata(original, { ffmpeg: options.ffmpeg });
	const version = crypto.randomUUID();
	const rootVersion = `${root}versions/${version}/`;
	const keys: string[] = [];
	const upload = async (key: string, body: Buffer | Uint8Array, contentType: string, cacheControl?: string) => {
		await storage.upload({ key, body, contentType, ...(cacheControl ? { cacheControl } : {}) });
		keys.push(key);
	};
	try {
		await upload(`${rootVersion}original`, original, originalMime || "application/octet-stream");
		await upload(`${rootVersion}main`, processed.main, processed.mimeType);
		const manifest: MediaManifest = {
			kind: "video",
			version,
			originalMimeType: originalMime,
			mimeType: processed.mimeType,
			width: processed.width ?? null,
			height: processed.height ?? null,
			...(options.storageKey ? { storageKey: options.storageKey } : {}),
		};
		await storage.upload({
			key: `${root}manifest.json`,
			body: Buffer.from(JSON.stringify(manifest)),
			contentType: "application/json",
			cacheControl: "public, max-age=0, must-revalidate",
		});
		if (previousManifest && previousManifest.version !== version) {
			const oldKeys = versionKeys(root, previousManifest.version, previousManifest.kind);
			await Promise.allSettled(oldKeys.map((key) => storage.delete(key)));
		}
		return { manifest, main: processed.main };
	} catch (error) {
		await Promise.allSettled(keys.map((key) => storage.delete(key)));
		throw error;
	}
}

export async function readImageDerivative(
	storage: Pick<Storage, "download">,
	id: string,
	name: ImageDerivativeName,
) {
	if (!["main", ...VARIANT_NAMES].includes(name)) throw new Error("Invalid derivative name");
	const root = prefix(id);
	const manifest = JSON.parse((await readBytes(storage, `${root}manifest.json`)).toString("utf8")) as MediaManifest;
	if (!UUID_RE.test(manifest.version)) throw new Error("Invalid media manifest");
	const key = `${root}versions/${manifest.version}/${name === "main" ? "main" : `${name}.webp`}`;
	const result = await storage.download(key);
	return {
		...result,
		contentType: name === "main" ? manifest.mimeType : "image/webp",
	};
}

export async function deleteMediaDerivatives(
	storage: Pick<Storage, "download" | "delete"> & Partial<Pick<Storage, "exists" | "list">>,
	id: string,
): Promise<void> {
	const root = prefix(id);
	const keysToDelete = new Set<string>([`${root}manifest.json`]);
	try {
		const manifest = await readMediaManifest(storage, id);
		if (manifest) {
			for (const key of versionKeys(root, manifest.version, manifest.kind)) {
				keysToDelete.add(key);
			}
			if (manifest.kind !== "video") {
				for (const key of versionKeys(root, manifest.version, "image")) {
					keysToDelete.add(key);
				}
			}
		}
	} catch {
		// Continue with prefix listing cleanup even if manifest is corrupt.
	}
	for (const listedKey of await listAllPrefixKeys(storage, root)) {
		keysToDelete.add(listedKey);
	}
	for (const listedVersionKey of await listAllPrefixKeys(storage, `${root}versions/`)) {
		keysToDelete.add(listedVersionKey);
	}
	await Promise.allSettled([...keysToDelete].map((key) => storage.delete(key)));
}
