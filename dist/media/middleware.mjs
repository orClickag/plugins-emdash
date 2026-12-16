import { a as isConvertibleImageMime, c as normalizeMimeType, i as extensionForMime, l as replaceExtensionForMime, n as normalizeFocal, o as isSupportedImageMime, r as processImage, s as isSupportedVideoMime, u as resolveMediaMimeType } from "../image-BDsweHm5.mjs";
import { createRequire } from "node:module";
import { MediaRepository, computeContentHash, ulid } from "emdash";
import { extname, join, resolve } from "node:path";
import { enrichImageMetadata } from "emdash/media";
import { MUTABLE_MEDIA_CACHE_CONTROL, isNotModified, isRouteCachedMedia, mediaCacheTag, storedMediaProtectionHeaders, validatorHeaders } from "emdash/media/image-endpoint";
import { BodyTooLargeError, multipartBudget, readRequestFormData } from "emdash/internal/request-body";
import { DEFAULT_MAX_UPLOAD_SIZE, formatFileSize, mediaConfirmBody, mediaFolderIdSchema, mediaReplaceMetadataForm, mediaUploadDeduplicateForm, mediaUploadEnsureUniqueFilenameForm, mediaUploadMetadataForm, mediaUploadUrlBody } from "emdash/api/schemas";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";

//#region packages/media-orclick/src/processing/video.ts
/** Parse video pixel dimensions from MP4 stsd (avc1/hvc1/mp4v), falling back to tkhd. */
function parseMp4Dimensions(bytes) {
	const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
	const containerBoxes = new Set([
		"moov",
		"trak",
		"mdia",
		"minf",
		"stbl"
	]);
	const visualEntries = new Set([
		"avc1",
		"avc3",
		"hvc1",
		"hev1",
		"mp4v",
		"vp09",
		"av01"
	]);
	let tkhdDims = null;
	function scan(start, end) {
		let offset = start;
		while (offset + 8 <= end) {
			let size = buf.readUInt32BE(offset);
			const type = buf.toString("ascii", offset + 4, offset + 8);
			let headerSize = 8;
			if (size === 1) {
				if (offset + 16 > end) break;
				size = Number(buf.readBigUInt64BE(offset + 8));
				headerSize = 16;
			} else if (size === 0) size = end - offset;
			if (size < headerSize || offset + size > end) break;
			const payloadStart = offset + headerSize;
			const payloadEnd = offset + size;
			if (type === "stsd" && payloadStart + 8 <= payloadEnd) {
				const found = scan(payloadStart + 8, payloadEnd);
				if (found) return found;
			} else if (visualEntries.has(type) && payloadStart + 28 <= payloadEnd) {
				const width = buf.readUInt16BE(payloadStart + 24);
				const height = buf.readUInt16BE(payloadStart + 26);
				if (width > 0 && height > 0) return {
					width,
					height
				};
			} else if (type === "tkhd" && payloadStart + 4 <= payloadEnd && !tkhdDims) {
				const widthOffset = buf.readUInt8(payloadStart) === 1 ? payloadStart + 88 : payloadStart + 76;
				if (widthOffset + 8 <= payloadEnd) {
					const width = Math.round(buf.readUInt32BE(widthOffset) / 65536);
					const height = Math.round(buf.readUInt32BE(widthOffset + 4) / 65536);
					if (width > 0 && height > 0) tkhdDims = {
						width,
						height
					};
				}
			} else if (containerBoxes.has(type)) {
				const found = scan(payloadStart, payloadEnd);
				if (found) return found;
			}
			offset += size;
		}
		return null;
	}
	return scan(0, buf.length) ?? tkhdDims;
}
function resolveFfmpegPath(explicitPath) {
	if (explicitPath) return explicitPath;
	if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH;
	for (const anchor of [resolve(process.cwd(), "package.json"), import.meta.url]) try {
		const candidate = createRequire(anchor)("ffmpeg-static");
		if (typeof candidate === "string" && candidate && existsSync(candidate)) return candidate;
	} catch {}
	return "ffmpeg";
}
/** Recode to a single MP4. Input and output files live in a private temporary directory. */
async function processVideo(original, options = {}) {
	const ffmpegBin = resolveFfmpegPath(options.ffmpeg);
	const directory = await mkdtemp(join(tmpdir(), "emdash-media-"));
	try {
		const input = join(directory, "input");
		const output = join(directory, "output.mp4");
		await writeFile(input, original);
		await new Promise((resolvePromise, rejectPromise) => {
			const child = spawn(ffmpegBin, [
				"-nostdin",
				"-hide_banner",
				"-loglevel",
				"error",
				"-i",
				input,
				"-map",
				"0:v:0",
				"-map",
				"0:a:0?",
				"-vf",
				"scale=1080:-2",
				"-c:v",
				"libx264",
				"-crf",
				"28",
				"-preset",
				"medium",
				"-pix_fmt",
				"yuv420p",
				"-c:a",
				"aac",
				"-b:a",
				"128k",
				"-movflags",
				"+faststart",
				"-y",
				output
			], { stdio: [
				"ignore",
				"ignore",
				"pipe"
			] });
			let errors = "";
			child.stderr.on("data", (chunk) => {
				errors = (errors + String(chunk)).slice(-8192);
			});
			child.on("error", rejectPromise);
			child.on("close", (code) => code === 0 ? resolvePromise() : rejectPromise(/* @__PURE__ */ new Error(`FFmpeg failed (${code}): ${errors}`)));
		});
		return await readFile(output);
	} finally {
		await rm(directory, {
			recursive: true,
			force: true
		});
	}
}
async function processVideoWithMetadata(original, options = {}) {
	const main = await processVideo(original, options);
	const dims = parseMp4Dimensions(main);
	return {
		main,
		mimeType: "video/mp4",
		width: dims?.width,
		height: dims?.height
	};
}

//#endregion
//#region packages/media-orclick/src/storage/derivatives.ts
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
//#region packages/media-orclick/src/runtime/http.ts
const MEDIA_UPLOAD_ROLE = 20;
const MEDIA_EDIT_OWN_ROLE = 30;
const MEDIA_EDIT_ANY_ROLE$1 = 40;
const MEDIA_UPLOAD_ALLOWLIST = [
	"image/png",
	"image/jpeg",
	"image/gif",
	"image/webp",
	"image/avif",
	"image/tiff",
	"image/svg+xml",
	"image/bmp",
	"image/jxl",
	"video/",
	"audio/",
	"application/pdf"
];
function jsonResponse(payload, status = 200) {
	return new Response(JSON.stringify(payload), {
		status,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "private, no-store"
		}
	});
}
function apiSuccessResponse(data, status = 200) {
	return jsonResponse({
		success: true,
		data
	}, status);
}
function apiErrorResponse(code, message, status = 400, details) {
	return jsonResponse({
		success: false,
		error: {
			code,
			message,
			...details ? { details } : {}
		}
	}, status);
}
function requireMediaUploadPerm(user) {
	if (!user) return apiErrorResponse("UNAUTHORIZED", "Authentication required", 401);
	if (typeof user.role !== "number" || user.role < MEDIA_UPLOAD_ROLE) return apiErrorResponse("FORBIDDEN", "Insufficient permissions", 403);
	return null;
}
function requireMediaEditOwnerPerm(user, authorId) {
	if (!user) return apiErrorResponse("UNAUTHORIZED", "Authentication required", 401);
	const role = typeof user.role === "number" ? user.role : 0;
	if (role >= MEDIA_EDIT_ANY_ROLE$1) return null;
	if (role >= MEDIA_EDIT_OWN_ROLE && authorId && user.id === authorId) return null;
	return apiErrorResponse("FORBIDDEN", "Insufficient permissions", 403);
}
function matchesMimeAllowlist(mimeType, allowlist) {
	const normalized = normalizeMimeType(mimeType);
	for (const entry of allowlist) {
		if (!entry || !entry.includes("/")) continue;
		const target = normalizeMimeType(entry);
		if (target.endsWith("/")) {
			if (normalized.startsWith(target)) return true;
		} else if (normalized === target) return true;
	}
	return false;
}
function addUrlToMedia(item) {
	return {
		...item,
		url: `/_emdash/api/media/file/${item.storageKey}`
	};
}
async function parseJsonRequestBody(request, schema, fallback) {
	const text = await request.text();
	let parsed;
	if (!text.trim()) if (fallback !== void 0) parsed = fallback;
	else return { error: apiErrorResponse("INVALID_JSON", "Request body is required", 400) };
	else try {
		parsed = JSON.parse(text);
	} catch {
		return { error: apiErrorResponse("INVALID_JSON", "Invalid JSON body", 400) };
	}
	const result = schema.safeParse(parsed);
	if (!result.success) return { error: apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400, { issues: result.error.issues.map((issue) => ({
		path: issue.path.map(String).join("."),
		message: issue.message
	})) }) };
	return { data: result.data };
}
async function resolveUploadAllowlist(db, fieldId, blockType, blockVersion) {
	if (!fieldId || !db) return MEDIA_UPLOAD_ALLOWLIST;
	try {
		if (fieldId.includes(":")) {
			const parts = fieldId.split(":");
			const outerId = parts.shift();
			const slug = parts.pop();
			if (!outerId || !slug || !blockType || !blockVersion) return MEDIA_UPLOAD_ALLOWLIST;
			const bt = await db.selectFrom("_emdash_block_types").select("id").where("slug", "=", blockType).executeTakeFirst();
			if (!bt?.id) return MEDIA_UPLOAD_ALLOWLIST;
			const btv = await db.selectFrom("_emdash_block_type_versions").select("fields").where("block_type_id", "=", bt.id).where("version", "=", blockVersion).executeTakeFirst();
			if (!btv?.fields) return MEDIA_UPLOAD_ALLOWLIST;
			const fields = JSON.parse(btv.fields);
			const [fieldSlug, subSlug] = slug.split(".");
			const field = Array.isArray(fields) ? fields.find((f) => f.slug === fieldSlug) : void 0;
			const list = subSlug ? field?.validation?.subFields?.find((sf) => sf.slug === subSlug)?.validation?.allowedMimeTypes : field?.validation?.allowedMimeTypes;
			if (Array.isArray(list) && list.length > 0 && list.every((item) => typeof item === "string")) return list;
			return MEDIA_UPLOAD_ALLOWLIST;
		}
		const [outerId, subSlug] = fieldId.split(".");
		if (!outerId) return MEDIA_UPLOAD_ALLOWLIST;
		const row = await db.selectFrom("_emdash_fields").select(["type", "validation"]).where("id", "=", outerId).executeTakeFirst();
		if (!row?.validation) return MEDIA_UPLOAD_ALLOWLIST;
		const validation = JSON.parse(row.validation);
		const list = subSlug ? validation?.subFields?.find((sf) => sf.slug === subSlug)?.validation?.allowedMimeTypes : validation?.allowedMimeTypes;
		if (Array.isArray(list) && list.length > 0 && list.every((item) => typeof item === "string")) return list;
	} catch {}
	return MEDIA_UPLOAD_ALLOWLIST;
}

//#endregion
//#region packages/media-orclick/src/runtime/service.ts
const WRAPPED_SYMBOL = Symbol.for("casa:media-handlers-wrapped");
const MEDIA_EDIT_ANY_ROLE = 40;
const SIGNED_UPLOAD_EXPIRES_IN_SECONDS = 3600;
const CONTENT_TYPE_RE = /^[a-z0-9][a-z0-9!#$&^+\-.]*\/[a-z0-9!#$&^+\-.]+(\s*;[^\r\n]*)?$/i;
async function readStorageBytes(storage, key, maxBytes) {
	const reader = (await storage.download(key)).body.getReader();
	const chunks = [];
	let total = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			total += value.byteLength;
			if (maxBytes && total > maxBytes) {
				await reader.cancel().catch(() => void 0);
				throw new Error("UPLOAD_TOO_LARGE");
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}
	return Buffer.concat(chunks.map((c) => Buffer.from(c)));
}
function decodeBase64(base64) {
	const cleaned = base64.replace(/\s+/g, "");
	return Buffer.from(cleaned, "base64");
}
function decodeThumbnail(thumbnail) {
	if (!thumbnail?.data) return void 0;
	try {
		const bytes = decodeBase64(thumbnail.data);
		return bytes.byteLength > 0 ? {
			bytes: new Uint8Array(bytes),
			contentType: thumbnail.contentType
		} : void 0;
	} catch {
		return;
	}
}
async function emitMediaAfterUpload(emdash, item, actor) {
	if (!item || !emdash?.hooks?.hasHooks?.("media:afterUpload") || !emdash.hooks.runMediaAfterUpload) return;
	const mediaItem = {
		id: item.id,
		filename: item.filename,
		mimeType: item.mimeType,
		size: item.size,
		url: addUrlToMedia(item).url,
		createdAt: item.createdAt
	};
	try {
		await emdash.hooks.runMediaAfterUpload(mediaItem, actor);
	} catch (error) {
		console.error("[media-processor] media:afterUpload hook failed:", error);
	}
}
async function processAndSaveMediaForUpload({ storage, id, original, filename, mimeType, focal = {
	x: .5,
	y: .5
}, knownDimensions, thumbnail, placeholders = true, reuseStorageKey, cacheControl, ffmpeg }) {
	const resolvedMime = resolveMediaMimeType(filename, mimeType);
	if (!resolvedMime) throw new Error("Unable to resolve media MIME type");
	const uploadedKeys = [];
	const resolveStorageKey = (targetMime) => {
		const ext = extensionForMime(targetMime, filename);
		if (reuseStorageKey && extname(reuseStorageKey).toLowerCase() === ext.toLowerCase()) return reuseStorageKey;
		return `${id}${ext}`;
	};
	try {
		if (isSupportedImageMime(resolvedMime)) {
			const storageKey = resolveStorageKey(isConvertibleImageMime(resolvedMime) ? "image/webp" : resolvedMime);
			const { manifest, main } = await saveImageDerivativesWithMain(storage, id, original, resolvedMime, focal, { storageKey });
			await storage.upload({
				key: storageKey,
				body: main,
				contentType: manifest.mimeType,
				...cacheControl ? { cacheControl } : {}
			});
			if (storageKey !== reuseStorageKey) uploadedKeys.push(storageKey);
			const enriched = await enrichImageMetadata(new Uint8Array(main), manifest.mimeType, {
				knownDimensions: manifest.width && manifest.height ? {
					width: manifest.width,
					height: manifest.height
				} : knownDimensions,
				placeholder: placeholders && thumbnail ? thumbnail : void 0,
				placeholders
			});
			return {
				filename: replaceExtensionForMime(filename, manifest.mimeType),
				mimeType: manifest.mimeType,
				size: main.byteLength,
				width: manifest.width ?? knownDimensions?.width ?? enriched.width ?? null,
				height: manifest.height ?? knownDimensions?.height ?? enriched.height ?? null,
				storageKey,
				blurhash: enriched.blurhash ?? null,
				dominantColor: enriched.dominantColor ?? null,
				manifest
			};
		}
		if (isSupportedVideoMime(resolvedMime)) {
			const storageKey = resolveStorageKey("video/mp4");
			const { manifest, main } = await saveVideoDerivativesWithMain(storage, id, original, resolvedMime, {
				ffmpeg,
				storageKey
			});
			await storage.upload({
				key: storageKey,
				body: main,
				contentType: "video/mp4",
				...cacheControl ? { cacheControl } : {}
			});
			if (storageKey !== reuseStorageKey) uploadedKeys.push(storageKey);
			return {
				filename: replaceExtensionForMime(filename, "video/mp4"),
				mimeType: "video/mp4",
				size: main.byteLength,
				width: manifest.width ?? knownDimensions?.width ?? null,
				height: manifest.height ?? knownDimensions?.height ?? null,
				storageKey,
				blurhash: null,
				dominantColor: null,
				manifest
			};
		}
		const storageKey = resolveStorageKey(resolvedMime);
		await storage.upload({
			key: storageKey,
			body: original,
			contentType: resolvedMime,
			...cacheControl ? { cacheControl } : {}
		});
		if (storageKey !== reuseStorageKey) uploadedKeys.push(storageKey);
		const enriched = resolvedMime.startsWith("image/") ? await enrichImageMetadata(new Uint8Array(original), resolvedMime, {
			knownDimensions,
			placeholder: placeholders && thumbnail ? thumbnail : void 0,
			placeholders
		}) : {};
		return {
			filename,
			mimeType: resolvedMime,
			size: original.byteLength,
			width: knownDimensions?.width ?? enriched.width ?? null,
			height: knownDimensions?.height ?? enriched.height ?? null,
			storageKey,
			blurhash: enriched.blurhash ?? null,
			dominantColor: enriched.dominantColor ?? null,
			manifest: null
		};
	} catch (error) {
		await Promise.allSettled(uploadedKeys.map((key) => storage.delete(key)));
		await deleteMediaDerivatives(storage, id).catch(() => void 0);
		throw error;
	}
}
async function syncFocalPointDerivatives(storage, item) {
	if (!storage || !item) return;
	const focal = typeof item.focalX === "number" && typeof item.focalY === "number" ? {
		x: item.focalX,
		y: item.focalY
	} : {
		x: .5,
		y: .5
	};
	const manifest = await readMediaManifest(storage, item.id);
	if (manifest) {
		if (manifest.kind === "video") return;
		await regenerateImageDerivatives(storage, item.id, focal);
		return;
	}
	if (!isSupportedImageMime(item.mimeType)) return;
	const original = await readStorageBytes(storage, item.storageKey);
	await saveImageDerivatives(storage, item.id, original, item.mimeType, focal, { storageKey: item.storageKey });
}
async function handleDirectUploadRequest({ request, emdash, user, ffmpeg }) {
	const denied = requireMediaUploadPerm(user);
	if (denied) return denied;
	if (!emdash?.db) return apiErrorResponse("NOT_CONFIGURED", "EmDash is not initialized", 500);
	if (!emdash?.storage) return apiErrorResponse("NO_STORAGE", "Storage not configured", 500);
	const rawMax = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
	if (!Number.isFinite(rawMax) || rawMax <= 0) return apiErrorResponse("CONFIGURATION_ERROR", "Invalid maxUploadSize configuration", 500);
	const maxUploadSize = rawMax;
	const contentLength = request.headers.get("Content-Length");
	if (contentLength && parseInt(contentLength, 10) > maxUploadSize) return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
	try {
		const formData = await readRequestFormData(request, multipartBudget(maxUploadSize));
		const fileEntry = formData.get("file");
		const file = fileEntry instanceof File ? fileEntry : null;
		if (!file) return apiErrorResponse("NO_FILE", "No file provided", 400);
		const deduplicateResult = mediaUploadDeduplicateForm.safeParse(formData.get("deduplicate") ?? void 0);
		if (!deduplicateResult.success) return apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400);
		const ensureUniqueFilenameResult = mediaUploadEnsureUniqueFilenameForm.safeParse(formData.get("ensureUniqueFilename") ?? void 0);
		if (!ensureUniqueFilenameResult.success) return apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400);
		const folderEntry = formData.get("folderId");
		let folderId;
		if (folderEntry !== null) {
			if (typeof folderEntry !== "string") return apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400);
			if (folderEntry === "unfiled") folderId = null;
			else {
				const folderResult = mediaFolderIdSchema.safeParse(folderEntry);
				if (!folderResult.success) return apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400);
				folderId = folderResult.data;
			}
		}
		const metadataResult = mediaUploadMetadataForm.safeParse({
			alt: formData.get("alt") ?? void 0,
			caption: formData.get("caption") ?? void 0
		});
		if (!metadataResult.success) return apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400);
		const fieldIdEntry = formData.get("fieldId");
		const fieldId = typeof fieldIdEntry === "string" && fieldIdEntry.length > 0 ? fieldIdEntry : null;
		const blockTypeEntry = formData.get("blockType");
		const blockVersionEntry = formData.get("blockVersion");
		const blockType = typeof blockTypeEntry === "string" ? blockTypeEntry : void 0;
		const blockVersion = typeof blockVersionEntry === "string" ? Number(blockVersionEntry) : void 0;
		const allowlist = await resolveUploadAllowlist(emdash.db, fieldId, blockType, blockVersion);
		let mimeType = resolveMediaMimeType(file.name, file.type);
		if (!mimeType || !matchesMimeAllowlist(mimeType, allowlist)) return apiErrorResponse("INVALID_TYPE", "File type not allowed", 400);
		if (file.size > maxUploadSize) return apiErrorResponse("PAYLOAD_TOO_LARGE", `File exceeds maximum size of ${formatFileSize(maxUploadSize)}`, 413);
		const original = Buffer.from(await file.arrayBuffer());
		const contentHash = await computeContentHash(new Uint8Array(original));
		const repo = new MediaRepository(emdash.db);
		if (deduplicateResult.data) {
			const existing = await repo.findByContentHash(contentHash);
			if (existing) return apiSuccessResponse({
				item: addUrlToMedia(existing),
				deduplicated: true
			});
		}
		let candidateFilename = ensureUniqueFilenameResult.data ? await repo.findAvailableFilename(file.name) : file.name;
		if (emdash.hooks?.hasHooks?.("media:beforeUpload") && emdash.hooks.runMediaBeforeUpload) try {
			const hookResult = await emdash.hooks.runMediaBeforeUpload({
				name: candidateFilename,
				type: mimeType,
				size: original.byteLength
			});
			candidateFilename = hookResult.file.name;
			mimeType = normalizeMimeType(hookResult.file.type) || mimeType;
		} catch {
			return apiErrorResponse("VALIDATION_ERROR", "Invalid media:beforeUpload result", 400);
		}
		const widthEntry = formData.get("width");
		const heightEntry = formData.get("height");
		const parsedW = typeof widthEntry === "string" ? parseInt(widthEntry, 10) : NaN;
		const parsedH = typeof heightEntry === "string" ? parseInt(heightEntry, 10) : NaN;
		const knownDimensions = Number.isFinite(parsedW) && parsedW > 0 && Number.isFinite(parsedH) && parsedH > 0 ? {
			width: parsedW,
			height: parsedH
		} : void 0;
		const thumbEntry = formData.get("thumbnail");
		const thumbFile = thumbEntry instanceof File ? thumbEntry : null;
		const placeholdersEnabled = emdash.config?.imagePlaceholders ?? true;
		const thumbnail = placeholdersEnabled && thumbFile ? {
			bytes: new Uint8Array(await thumbFile.arrayBuffer()),
			contentType: thumbFile.type
		} : void 0;
		const id = ulid();
		const processed = await processAndSaveMediaForUpload({
			storage: emdash.storage,
			id,
			original,
			filename: candidateFilename,
			mimeType,
			knownDimensions,
			thumbnail,
			placeholders: placeholdersEnabled,
			ffmpeg
		});
		const finalFilename = ensureUniqueFilenameResult.data ? await repo.findAvailableFilename(processed.filename) : processed.filename;
		const now = (/* @__PURE__ */ new Date()).toISOString();
		try {
			await emdash.db.insertInto("media").values({
				id,
				filename: finalFilename,
				mime_type: processed.mimeType,
				size: processed.size,
				width: processed.width,
				height: processed.height,
				focal_x: null,
				focal_y: null,
				alt: metadataResult.data.alt ?? null,
				caption: metadataResult.data.caption ?? null,
				storage_key: processed.storageKey,
				content_hash: contentHash,
				blurhash: processed.blurhash,
				dominant_color: processed.dominantColor,
				status: "ready",
				created_at: now,
				author_id: user?.id ?? null,
				folder_id: folderId ?? null
			}).execute();
		} catch (dbError) {
			await Promise.allSettled([emdash.storage.delete(processed.storageKey), deleteMediaDerivatives(emdash.storage, id)]);
			throw dbError;
		}
		const item = await repo.findById(id);
		await emitMediaAfterUpload(emdash, item, user?.id && typeof user.role === "number" ? {
			id: user.id,
			role: user.role,
			source: "api"
		} : void 0);
		if (!item) return apiErrorResponse("UPLOAD_ERROR", "Created media item could not be loaded", 500);
		return apiSuccessResponse({ item: addUrlToMedia(item) }, 201);
	} catch (error) {
		if (error instanceof BodyTooLargeError) return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
		console.error("[media-processor] Upload failed:", error);
		return apiErrorResponse("UPLOAD_ERROR", error instanceof Error ? error.message : "Upload failed", 500);
	}
}
async function handleUploadUrlRequest({ request, emdash, user }) {
	const denied = requireMediaUploadPerm(user);
	if (denied) return denied;
	if (!emdash?.storage) return apiErrorResponse("NO_STORAGE", "Storage not configured.", 501);
	if (!emdash?.db) return apiErrorResponse("NOT_CONFIGURED", "EmDash is not initialized", 500);
	const maxSize = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
	if (!Number.isFinite(maxSize) || maxSize <= 0) return apiErrorResponse("CONFIGURATION_ERROR", "Invalid maxUploadSize configuration", 500);
	const parsed = await parseJsonRequestBody(request, mediaUploadUrlBody(maxSize));
	if (parsed.error) return parsed.error;
	const body = parsed.data;
	let beforeUploadFile = {
		name: body.filename,
		type: body.contentType,
		size: body.size
	};
	if (emdash.hooks?.hasHooks?.("media:beforeUpload") && emdash.hooks.runMediaBeforeUpload) try {
		const hookResult = await emdash.hooks.runMediaBeforeUpload(beforeUploadFile);
		beforeUploadFile = {
			name: hookResult.file.name,
			type: hookResult.file.type,
			size: body.size
		};
	} catch {
		return apiErrorResponse("VALIDATION_ERROR", "Invalid media:beforeUpload result", 400);
	}
	const mimeType = resolveMediaMimeType(beforeUploadFile.name, beforeUploadFile.type);
	const allowlist = await resolveUploadAllowlist(emdash.db, body.fieldId ?? null, body.blockType, body.blockVersion);
	if (!mimeType || !matchesMimeAllowlist(mimeType, allowlist)) return apiErrorResponse("INVALID_TYPE", "File type not allowed", 400);
	const repo = new MediaRepository(emdash.db);
	if (body.deduplicate !== false && body.contentHash && body.size > 0) {
		const existing = await repo.findByContentHash(body.contentHash);
		if (existing && existing.size === body.size) return apiSuccessResponse({
			existing: true,
			mediaId: existing.id,
			storageKey: existing.storageKey,
			url: addUrlToMedia(existing).url
		});
	}
	const filename = body.ensureUniqueFilename ? await repo.findAvailableFilename(beforeUploadFile.name) : beforeUploadFile.name;
	const storageKey = `${ulid()}${extname(filename) || extensionForMime(mimeType)}`;
	let signedUrl = null;
	try {
		signedUrl = await emdash.storage.getSignedUploadUrl({
			key: storageKey,
			contentType: mimeType,
			size: body.size,
			expiresIn: SIGNED_UPLOAD_EXPIRES_IN_SECONDS
		});
	} catch (error) {
		if (!(error && typeof error === "object" && "code" in error && error.code === "NOT_SUPPORTED")) throw error;
	}
	const mediaItem = await repo.createPending({
		filename,
		mimeType,
		size: body.size,
		storageKey,
		authorId: user?.id,
		folderId: body.folderId
	});
	return apiSuccessResponse({
		uploadUrl: signedUrl?.url ?? `/_emdash/api/media/${mediaItem.id}/upload`,
		method: signedUrl?.method ?? "PUT",
		headers: signedUrl?.headers ?? {
			"Content-Type": mimeType,
			"X-EmDash-Request": "1"
		},
		mediaId: mediaItem.id,
		storageKey,
		expiresAt: signedUrl?.expiresAt ?? new Date(Date.now() + 3600 * 1e3).toISOString()
	});
}
async function handleConfirmUploadRequest({ id, request, emdash, user, ffmpeg }) {
	const denied = requireMediaUploadPerm(user);
	if (denied) return denied;
	if (!id) return apiErrorResponse("INVALID_REQUEST", "Media ID is required", 400);
	if (!emdash?.db) return apiErrorResponse("NOT_CONFIGURED", "EmDash is not initialized", 500);
	if (!emdash?.storage) return apiErrorResponse("NO_STORAGE", "Storage not configured", 500);
	const parsed = await parseJsonRequestBody(request, mediaConfirmBody, {});
	if (parsed.error) return parsed.error;
	const body = parsed.data;
	const repo = new MediaRepository(emdash.db);
	const existing = await repo.findById(id);
	if (!existing) return apiErrorResponse("NOT_FOUND", `Media item not found: ${id}`, 404);
	if ((typeof user?.role === "number" ? user.role : 0) < MEDIA_EDIT_ANY_ROLE && (existing.authorId ?? "") !== (user?.id ?? "")) return apiErrorResponse("FORBIDDEN", "Insufficient permissions", 403);
	if (existing.status === "ready") {
		await repo.deleteUploadAttempt(existing.storageKey).catch(() => void 0);
		return apiSuccessResponse({ item: addUrlToMedia(existing) });
	}
	if (existing.status !== "pending") return apiErrorResponse("INVALID_STATE", `Media item is not pending: ${existing.status}`, 400);
	if (body.size !== void 0 && existing.size !== null && body.size !== existing.size) return apiErrorResponse("UPLOAD_SIZE_MISMATCH", "Confirmed size does not match the pending media item", 400);
	if (!await emdash.storage.exists(existing.storageKey)) {
		await repo.markFailed(id, existing.storageKey);
		return apiErrorResponse("FILE_NOT_FOUND", "File was not uploaded to storage", 400);
	}
	const maxSize = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
	const original = await readStorageBytes(emdash.storage, existing.storageKey, maxSize);
	if (existing.size !== null && original.byteLength !== existing.size) return apiErrorResponse("UPLOAD_SIZE_MISMATCH", "Stored file size does not match the pending media item", 400);
	const contentHash = await computeContentHash(new Uint8Array(original));
	const knownDimensions = body.width != null && body.height != null ? {
		width: body.width,
		height: body.height
	} : void 0;
	const placeholdersEnabled = emdash.config?.imagePlaceholders ?? true;
	const thumbnail = placeholdersEnabled ? decodeThumbnail(body.thumbnail) : void 0;
	const processed = await processAndSaveMediaForUpload({
		storage: emdash.storage,
		id,
		original,
		filename: existing.filename,
		mimeType: existing.mimeType,
		knownDimensions,
		thumbnail,
		placeholders: placeholdersEnabled,
		ffmpeg
	});
	const updated = await emdash.db.updateTable("media").set({
		filename: processed.filename,
		mime_type: processed.mimeType,
		size: processed.size,
		width: processed.width,
		height: processed.height,
		storage_key: processed.storageKey,
		content_hash: contentHash,
		blurhash: processed.blurhash,
		dominant_color: processed.dominantColor,
		status: "ready"
	}).where("id", "=", id).where("status", "=", "pending").executeTakeFirst();
	if (Number(updated.numUpdatedRows ?? 0) === 0) {
		await Promise.allSettled([emdash.storage.delete(processed.storageKey), deleteMediaDerivatives(emdash.storage, id)]);
		const current = await repo.findById(id);
		if (current?.status === "ready") return apiSuccessResponse({ item: addUrlToMedia(current) });
		return apiErrorResponse("INVALID_STATE", "Media item changed during confirmation", 409);
	}
	if (existing.storageKey !== processed.storageKey) await emdash.storage.delete(existing.storageKey).catch(() => void 0);
	await repo.deleteUploadAttempt(existing.storageKey).catch(() => void 0);
	const item = await repo.findById(id);
	await emitMediaAfterUpload(emdash, item, user?.id && typeof user.role === "number" ? {
		id: user.id,
		role: user.role,
		source: "api"
	} : void 0);
	if (!item) return apiErrorResponse("CONFIRM_ERROR", "Confirmed media item could not be loaded", 500);
	return apiSuccessResponse({ item: addUrlToMedia(item) });
}
async function handleReplaceMediaRequest({ id, request, emdash, user, cache, ffmpeg }) {
	if (!user) return apiErrorResponse("UNAUTHORIZED", "Authentication required", 401);
	if (!id) return apiErrorResponse("INVALID_REQUEST", "Media ID required", 400);
	if (!emdash?.db || !emdash?.handleMediaGet) return apiErrorResponse("NOT_CONFIGURED", "EmDash is not initialized", 500);
	if (!emdash.storage) return apiErrorResponse("NO_STORAGE", "Storage not configured", 500);
	const getResult = await emdash.handleMediaGet(id);
	if (!getResult.success || !getResult.data?.item) return apiErrorResponse("NOT_FOUND", "Media item not found", 404);
	const media = getResult.data.item;
	const ownerDenied = requireMediaEditOwnerPerm(user, media.authorId ?? "");
	if (ownerDenied) return ownerDenied;
	if (media.status !== "ready") return apiErrorResponse("INVALID_STATE", "Only ready media can be replaced", 400);
	const sourceIsImage = isSupportedImageMime(media.mimeType) || normalizeMimeType(media.mimeType).startsWith("image/");
	const sourceIsVideo = isSupportedVideoMime(media.mimeType);
	if (!sourceIsImage && !sourceIsVideo) return apiErrorResponse("INVALID_TYPE", "Media type cannot be replaced", 400);
	const rawMax = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
	const maxUploadSize = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : DEFAULT_MAX_UPLOAD_SIZE;
	const contentLength = request.headers.get("Content-Length");
	if (contentLength && parseInt(contentLength, 10) > maxUploadSize) return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
	try {
		const formData = await readRequestFormData(request, multipartBudget(maxUploadSize));
		const fileEntry = formData.get("file");
		const file = fileEntry instanceof File ? fileEntry : null;
		if (!file) return apiErrorResponse("NO_FILE", "No file provided", 400);
		if (file.size === 0) return apiErrorResponse("VALIDATION_ERROR", "Replacement file is empty", 400);
		if (file.size > maxUploadSize) return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
		const replacementMime = resolveMediaMimeType(file.name, file.type);
		if (sourceIsImage && !isSupportedImageMime(replacementMime)) return apiErrorResponse("INVALID_TYPE", "Replacement file must be a supported image", 400);
		if (sourceIsVideo && !isSupportedVideoMime(replacementMime)) return apiErrorResponse("INVALID_TYPE", "Replacement file must be a supported video", 400);
		const metadataResult = mediaReplaceMetadataForm.safeParse({
			width: formData.get("width"),
			height: formData.get("height")
		});
		const knownDimensions = metadataResult.success ? {
			width: metadataResult.data.width,
			height: metadataResult.data.height
		} : void 0;
		const original = Buffer.from(await file.arrayBuffer());
		const contentHash = await computeContentHash(new Uint8Array(original));
		const placeholdersEnabled = emdash.config?.imagePlaceholders ?? true;
		const processed = await processAndSaveMediaForUpload({
			storage: emdash.storage,
			id,
			original,
			filename: media.filename,
			mimeType: replacementMime,
			focal: {
				x: .5,
				y: .5
			},
			knownDimensions,
			placeholders: placeholdersEnabled,
			reuseStorageKey: media.storageKey,
			cacheControl: MUTABLE_MEDIA_CACHE_CONTROL,
			ffmpeg
		});
		await emdash.db.updateTable("media").set({
			mime_type: processed.mimeType,
			size: processed.size,
			width: processed.width,
			height: processed.height,
			storage_key: processed.storageKey,
			content_hash: contentHash,
			blurhash: processed.blurhash,
			dominant_color: processed.dominantColor,
			focal_x: null,
			focal_y: null
		}).where("id", "=", id).where("status", "=", "ready").execute();
		if (processed.storageKey !== media.storageKey) await emdash.storage.delete(media.storageKey).catch(() => void 0);
		if (cache?.enabled && cache.invalidate) {
			const tags = [];
			if (isRouteCachedMedia(media.storageKey, media.mimeType)) tags.push(mediaCacheTag(media.storageKey));
			if (isRouteCachedMedia(processed.storageKey, processed.mimeType)) tags.push(mediaCacheTag(processed.storageKey));
			if (tags.length > 0) await cache.invalidate({ tags });
		}
		const updated = await new MediaRepository(emdash.db).findById(id);
		await emitMediaAfterUpload(emdash, updated, user?.id && typeof user.role === "number" ? {
			id: user.id,
			role: user.role,
			source: "api"
		} : void 0);
		if (!updated) return apiErrorResponse("MEDIA_REPLACE_ERROR", "Replaced media item could not be loaded", 500);
		return apiSuccessResponse({ item: addUrlToMedia(updated) });
	} catch (error) {
		if (error instanceof BodyTooLargeError) return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
		console.error("[media-processor] Replace failed:", error);
		return apiErrorResponse("MEDIA_REPLACE_ERROR", "Failed to replace media", 500);
	}
}
async function handleVariantRequest({ request, storage }) {
	if (!storage) return apiErrorResponse("NO_STORAGE", "Storage not configured", 500);
	const url = new URL(request.url);
	const id = url.searchParams.get("id") ?? "";
	const name = url.searchParams.get("name") ?? "main";
	if (!id) return apiErrorResponse("INVALID_REQUEST", "Media ID required", 400);
	try {
		const result = await readImageDerivative(storage, id, name);
		if (isNotModified(request, result.size, result.lastModified, name)) {
			await result.body?.cancel?.().catch(() => void 0);
			return new Response(null, {
				status: 304,
				headers: {
					"Content-Type": result.contentType,
					"Cache-Control": MUTABLE_MEDIA_CACHE_CONTROL,
					...validatorHeaders(result.size, result.lastModified, name)
				}
			});
		}
		const headers = {
			"Content-Type": result.contentType,
			"Cache-Control": MUTABLE_MEDIA_CACHE_CONTROL,
			...storedMediaProtectionHeaders(result.contentType),
			...validatorHeaders(result.size, result.lastModified, name)
		};
		if (result.size) headers["Content-Length"] = String(result.size);
		if (request.method === "HEAD") {
			await result.body?.cancel?.().catch(() => void 0);
			return new Response(null, {
				status: 200,
				headers
			});
		}
		return new Response(result.body, {
			status: 200,
			headers
		});
	} catch (error) {
		const msg = error instanceof Error ? error.message : "";
		if (/Invalid media ID|Invalid derivative name/i.test(msg)) return apiErrorResponse("INVALID_REQUEST", msg, 400);
		return apiErrorResponse("NOT_FOUND", "Variant not found", 404);
	}
}
function wrapEmDashHandlers(emdash, { cache, ffmpeg } = {}) {
	if (!emdash || emdash[WRAPPED_SYMBOL]) return emdash;
	emdash[WRAPPED_SYMBOL] = true;
	const originalUpdate = emdash.handleMediaUpdate?.bind(emdash);
	if (originalUpdate) emdash.handleMediaUpdate = async (id, input) => {
		const result = await originalUpdate(id, input);
		if (result?.success && result.data?.item && emdash.storage && input && input.focalX !== void 0 && input.focalY !== void 0) {
			await syncFocalPointDerivatives(emdash.storage, result.data.item);
			if (cache?.enabled && cache.invalidate && isRouteCachedMedia(result.data.item.storageKey, result.data.item.mimeType)) await cache.invalidate({ tags: [mediaCacheTag(result.data.item.storageKey)] });
		}
		return result;
	};
	const originalDelete = emdash.handleMediaDelete?.bind(emdash);
	if (originalDelete) emdash.handleMediaDelete = async (id) => {
		const result = await originalDelete(id);
		if (result?.success && emdash.storage) await deleteMediaDerivatives(emdash.storage, id);
		return result;
	};
	const originalUpload = emdash.handleMediaUpload?.bind(emdash);
	if (originalUpload) emdash.handleMediaUpload = async (input, actor) => {
		if (!emdash.storage || !emdash.db) return originalUpload(input, actor);
		if (!input?.base64 || !input?.contentType) return {
			success: false,
			error: {
				code: "VALIDATION_ERROR",
				message: "base64 and contentType are required"
			}
		};
		let mimeType = resolveMediaMimeType(input.filename, input.contentType);
		if (!CONTENT_TYPE_RE.test(mimeType || "") || !matchesMimeAllowlist(mimeType, MEDIA_UPLOAD_ALLOWLIST)) return {
			success: false,
			error: {
				code: "INVALID_TYPE",
				message: "File type not allowed"
			}
		};
		const original = decodeBase64(input.base64);
		const rawMax = input.maxUploadSize ?? emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
		if (original.byteLength > rawMax) return {
			success: false,
			error: {
				code: "PAYLOAD_TOO_LARGE",
				message: `File exceeds maximum size of ${formatFileSize(rawMax)}`
			}
		};
		let filename = input.filename;
		if (emdash.hooks?.hasHooks?.("media:beforeUpload") && emdash.hooks.runMediaBeforeUpload) {
			const hookRes = await emdash.hooks.runMediaBeforeUpload({
				name: filename,
				type: mimeType,
				size: original.byteLength
			});
			filename = hookRes.file.name;
			mimeType = normalizeMimeType(hookRes.file.type) || mimeType;
		}
		const contentHash = await computeContentHash(new Uint8Array(original));
		const repo = new MediaRepository(emdash.db);
		const existing = await repo.findByContentHash(contentHash);
		if (existing) return {
			success: true,
			data: {
				item: addUrlToMedia(existing),
				deduplicated: true
			}
		};
		const id = ulid();
		const processed = await processAndSaveMediaForUpload({
			storage: emdash.storage,
			id,
			original,
			filename,
			mimeType,
			placeholders: input.placeholders ?? emdash.config?.imagePlaceholders ?? true,
			ffmpeg
		});
		try {
			await emdash.db.insertInto("media").values({
				id,
				filename: processed.filename,
				mime_type: processed.mimeType,
				size: processed.size,
				width: processed.width,
				height: processed.height,
				focal_x: null,
				focal_y: null,
				alt: input.alt ?? null,
				caption: input.caption ?? null,
				storage_key: processed.storageKey,
				content_hash: contentHash,
				blurhash: processed.blurhash,
				dominant_color: processed.dominantColor,
				status: "ready",
				created_at: (/* @__PURE__ */ new Date()).toISOString(),
				author_id: input.authorId ?? null,
				folder_id: null
			}).execute();
		} catch (dbError) {
			await Promise.allSettled([emdash.storage.delete(processed.storageKey), deleteMediaDerivatives(emdash.storage, id)]);
			throw dbError;
		}
		const item = await repo.findById(id);
		await emitMediaAfterUpload(emdash, item, actor);
		if (!item) return {
			success: false,
			error: {
				code: "UPLOAD_ERROR",
				message: "Created media item could not be loaded"
			}
		};
		return {
			success: true,
			data: { item: addUrlToMedia(item) }
		};
	};
	const originalRegister = emdash.handleMediaRegisterUpload?.bind(emdash);
	if (originalRegister) emdash.handleMediaRegisterUpload = async (input, actor) => {
		if (!emdash.storage || !emdash.db) return originalRegister(input, actor);
		const repo = new MediaRepository(emdash.db);
		const pending = await repo.findPendingByStorageKey(input.storageKey);
		if (!pending) return originalRegister(input, actor);
		if ((pending.authorId ?? null) !== (input.authorId ?? null)) return originalRegister(input, actor);
		if (!await emdash.storage.exists(input.storageKey)) return originalRegister(input, actor);
		const maxSize = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
		const original = await readStorageBytes(emdash.storage, input.storageKey, maxSize);
		if (pending.size !== null && original.byteLength !== pending.size) return {
			success: false,
			error: {
				code: "UPLOAD_SIZE_MISMATCH",
				message: "Stored file size does not match the pending upload"
			}
		};
		const contentHash = await computeContentHash(new Uint8Array(original));
		const processed = await processAndSaveMediaForUpload({
			storage: emdash.storage,
			id: pending.id,
			original,
			filename: pending.filename,
			mimeType: pending.mimeType,
			placeholders: emdash.config?.imagePlaceholders ?? true,
			ffmpeg
		});
		await emdash.db.updateTable("media").set({
			filename: processed.filename,
			mime_type: processed.mimeType,
			size: processed.size,
			width: processed.width,
			height: processed.height,
			storage_key: processed.storageKey,
			content_hash: contentHash,
			blurhash: processed.blurhash,
			dominant_color: processed.dominantColor,
			status: "ready"
		}).where("id", "=", pending.id).where("status", "=", "pending").execute();
		if (input.storageKey !== processed.storageKey) await emdash.storage.delete(input.storageKey).catch(() => void 0);
		await repo.deleteUploadAttempt(input.storageKey).catch(() => void 0);
		const item = await repo.findById(pending.id);
		await emitMediaAfterUpload(emdash, item, actor);
		if (!item) return {
			success: false,
			error: {
				code: "MEDIA_REGISTER_ERROR",
				message: "Registered media item could not be loaded"
			}
		};
		return {
			success: true,
			data: { item: addUrlToMedia(item) }
		};
	};
	return emdash;
}

//#endregion
//#region packages/media-orclick/src/middleware.ts
function stripTrailingSlash(pathname) {
	return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}
function createMediaHandler(options = {}) {
	const ffmpeg = options.ffmpeg;
	return async (context, next) => {
		const emdash = context.locals.emdash;
		if (emdash) wrapEmDashHandlers(emdash, {
			cache: context.cache,
			ffmpeg
		});
		const pathname = stripTrailingSlash(context.url.pathname);
		const method = context.request.method.toUpperCase();
		if (pathname === "/_emdash/api/media" && method === "POST") return handleDirectUploadRequest({
			request: context.request,
			emdash,
			user: context.locals.user,
			ffmpeg
		});
		if (pathname === "/_emdash/api/media/upload-url" && method === "POST") return handleUploadUrlRequest({
			request: context.request,
			emdash,
			user: context.locals.user
		});
		const confirmMatch = pathname.match(/^\/_emdash\/api\/media\/([^/]+)\/confirm$/);
		if (confirmMatch && method === "POST") return handleConfirmUploadRequest({
			id: decodeURIComponent(confirmMatch[1]),
			request: context.request,
			emdash,
			user: context.locals.user,
			ffmpeg
		});
		const replaceMatch = pathname.match(/^\/_emdash\/api\/media\/([^/]+)\/replace$/);
		if (replaceMatch && method === "PUT") return handleReplaceMediaRequest({
			id: decodeURIComponent(replaceMatch[1]),
			request: context.request,
			emdash,
			user: context.locals.user,
			cache: context.cache,
			ffmpeg
		});
		if (pathname === "/_emdash/api/plugins/media-processor/variant" && (method === "GET" || method === "HEAD")) return handleVariantRequest({
			request: context.request,
			storage: emdash?.storage
		});
		return next();
	};
}
function createMediaMiddleware(options = {}) {
	const handler = createMediaHandler(options);
	return (context, next) => handler(context, next);
}

//#endregion
export { createMediaHandler, createMediaMiddleware };