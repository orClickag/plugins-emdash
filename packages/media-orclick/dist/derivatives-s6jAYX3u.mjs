import { l as normalizeMimeType, n as normalizeFocal, r as processImage } from "./image-BPbMOjbS.mjs";
import { r as processVideoWithMetadata } from "./video-BV5yjfYM.mjs";

//#region src/storage/derivatives.ts
const UUID_RE = /^[a-f0-9-]{36}$/;
const VARIANT_NAMES = [
	"xs",
	"sm",
	"lg",
	"xl",
	"og"
];
function prefix(id) {
	if (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) throw new Error("Invalid media ID");
	return `_media-processed/${id}/`;
}
async function readBytes(storage, key) {
	const file = await storage.download(key);
	return Buffer.from(await new Response(file.body).arrayBuffer());
}
function versionKeys(root, version, kind = "image") {
	const base = `${root}versions/${version}/`;
	const keys = [`${base}original`, `${base}main`];
	if (kind !== "video") for (const name of VARIANT_NAMES) keys.push(`${base}${name}.webp`);
	return keys;
}
async function listAllPrefixKeys(storage, prefixPath) {
	if (typeof storage.list !== "function") return [];
	const keys = [];
	let cursor;
	do {
		const page = await storage.list({
			prefix: prefixPath,
			limit: 1e3,
			cursor
		});
		for (const file of page?.files ?? []) if (file?.key) keys.push(file.key);
		cursor = page?.nextCursor;
	} while (cursor);
	return keys;
}
async function readMediaManifest(storage, id) {
	const manifestKey = `${prefix(id)}manifest.json`;
	if (typeof storage.exists === "function") {
		if (!await storage.exists(manifestKey)) return null;
	}
	try {
		const manifest = JSON.parse((await readBytes(storage, manifestKey)).toString("utf8"));
		if (!manifest || typeof manifest !== "object" || !UUID_RE.test(manifest.version)) throw new Error("Invalid media manifest");
		return manifest;
	} catch (error) {
		if (error instanceof Error && (error.message === "Invalid media manifest" || !/not found|missing/i.test(error.message))) throw error;
		return null;
	}
}
async function saveImageDerivativesWithMain(storage, id, original, mimeType, focal, extra = {}) {
	const root = prefix(id);
	const resolvedFocal = normalizeFocal(focal);
	const originalMime = normalizeMimeType(mimeType);
	const previousManifest = await readMediaManifest(storage, id).catch(() => null);
	const processed = await processImage(original, originalMime, resolvedFocal);
	const version = crypto.randomUUID();
	const rootVersion = `${root}versions/${version}/`;
	const keys = [];
	const upload = async (key, body, contentType, cacheControl) => {
		await storage.upload({
			key,
			body,
			contentType,
			...cacheControl ? { cacheControl } : {}
		});
		keys.push(key);
	};
	try {
		await upload(`${rootVersion}original`, original, originalMime);
		await upload(`${rootVersion}main`, processed.main, processed.mimeType);
		for (const [name, bytes] of Object.entries(processed.variants)) await upload(`${rootVersion}${name}.webp`, bytes, "image/webp");
		const manifest = {
			kind: "image",
			version,
			originalMimeType: originalMime,
			mimeType: processed.mimeType,
			width: processed.width,
			height: processed.height,
			focal: resolvedFocal,
			...extra.storageKey ? { storageKey: extra.storageKey } : {}
		};
		await storage.upload({
			key: `${root}manifest.json`,
			body: Buffer.from(JSON.stringify(manifest)),
			contentType: "application/json",
			cacheControl: "public, max-age=0, must-revalidate"
		});
		if (previousManifest && previousManifest.version !== version) {
			const oldKeys = versionKeys(root, previousManifest.version, previousManifest.kind);
			await Promise.allSettled(oldKeys.map((key) => storage.delete(key)));
		}
		return {
			manifest,
			main: processed.main,
			variants: processed.variants
		};
	} catch (error) {
		await Promise.allSettled(keys.map((key) => storage.delete(key)));
		throw error;
	}
}
/** Store the original once and publish a complete set of versioned derivatives. */
async function saveImageDerivatives(storage, id, original, mimeType, focal, extra = {}) {
	const { manifest } = await saveImageDerivativesWithMain(storage, id, original, mimeType, focal, extra);
	return manifest;
}
/** Regeneration always reads the saved original, not an already compressed variant. */
async function regenerateImageDerivatives(storage, id, focal) {
	const root = prefix(id);
	const manifest = JSON.parse((await readBytes(storage, `${root}manifest.json`)).toString("utf8"));
	if (!UUID_RE.test(manifest.version)) throw new Error("Invalid media manifest");
	if (manifest.kind === "video") throw new Error("Focal regeneration is only supported for images");
	return saveImageDerivatives(storage, id, await readBytes(storage, `${root}versions/${manifest.version}/original`), manifest.originalMimeType, focal, { storageKey: manifest.storageKey });
}
/** Store the original video and transcoded MP4 through the same storage adapter. */
async function saveVideoDerivativesWithMain(storage, id, original, mimeType, options = {}) {
	const root = prefix(id);
	const originalMime = normalizeMimeType(mimeType);
	const previousManifest = await readMediaManifest(storage, id).catch(() => null);
	const processed = await processVideoWithMetadata(original, { ffmpeg: options.ffmpeg });
	const version = crypto.randomUUID();
	const rootVersion = `${root}versions/${version}/`;
	const keys = [];
	const upload = async (key, body, contentType, cacheControl) => {
		await storage.upload({
			key,
			body,
			contentType,
			...cacheControl ? { cacheControl } : {}
		});
		keys.push(key);
	};
	try {
		await upload(`${rootVersion}original`, original, originalMime || "application/octet-stream");
		await upload(`${rootVersion}main`, processed.main, processed.mimeType);
		const manifest = {
			kind: "video",
			version,
			originalMimeType: originalMime,
			mimeType: processed.mimeType,
			width: processed.width ?? null,
			height: processed.height ?? null,
			...options.storageKey ? { storageKey: options.storageKey } : {}
		};
		await storage.upload({
			key: `${root}manifest.json`,
			body: Buffer.from(JSON.stringify(manifest)),
			contentType: "application/json",
			cacheControl: "public, max-age=0, must-revalidate"
		});
		if (previousManifest && previousManifest.version !== version) {
			const oldKeys = versionKeys(root, previousManifest.version, previousManifest.kind);
			await Promise.allSettled(oldKeys.map((key) => storage.delete(key)));
		}
		return {
			manifest,
			main: processed.main
		};
	} catch (error) {
		await Promise.allSettled(keys.map((key) => storage.delete(key)));
		throw error;
	}
}
async function readImageDerivative(storage, id, name) {
	if (!["main", ...VARIANT_NAMES].includes(name)) throw new Error("Invalid derivative name");
	const root = prefix(id);
	const manifest = JSON.parse((await readBytes(storage, `${root}manifest.json`)).toString("utf8"));
	if (!UUID_RE.test(manifest.version)) throw new Error("Invalid media manifest");
	const key = `${root}versions/${manifest.version}/${name === "main" ? "main" : `${name}.webp`}`;
	return {
		...await storage.download(key),
		contentType: name === "main" ? manifest.mimeType : "image/webp"
	};
}
async function deleteMediaDerivatives(storage, id) {
	const root = prefix(id);
	const keysToDelete = new Set([`${root}manifest.json`]);
	try {
		const manifest = await readMediaManifest(storage, id);
		if (manifest) {
			for (const key of versionKeys(root, manifest.version, manifest.kind)) keysToDelete.add(key);
			if (manifest.kind !== "video") for (const key of versionKeys(root, manifest.version, "image")) keysToDelete.add(key);
		}
	} catch {}
	for (const listedKey of await listAllPrefixKeys(storage, root)) keysToDelete.add(listedKey);
	for (const listedVersionKey of await listAllPrefixKeys(storage, `${root}versions/`)) keysToDelete.add(listedVersionKey);
	await Promise.allSettled([...keysToDelete].map((key) => storage.delete(key)));
}

//#endregion
export { saveImageDerivatives as a, regenerateImageDerivatives as i, readImageDerivative as n, saveImageDerivativesWithMain as o, readMediaManifest as r, saveVideoDerivativesWithMain as s, deleteMediaDerivatives as t };