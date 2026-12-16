import { extname } from "node:path";
import {
	MediaRepository,
	computeContentHash,
	ulid,
	type MediaItem,
	type Storage,
} from "emdash";
import { enrichImageMetadata } from "emdash/media";
import {
	MUTABLE_MEDIA_CACHE_CONTROL,
	isNotModified,
	isRouteCachedMedia,
	mediaCacheTag,
	storedMediaProtectionHeaders,
	validatorHeaders,
} from "emdash/media/image-endpoint";
import { BodyTooLargeError, multipartBudget, readRequestFormData } from "emdash/internal/request-body";
import {
	DEFAULT_MAX_UPLOAD_SIZE,
	formatFileSize,
	mediaConfirmBody,
	mediaFolderIdSchema,
	mediaReplaceMetadataForm,
	mediaUploadDeduplicateForm,
	mediaUploadEnsureUniqueFilenameForm,
	mediaUploadMetadataForm,
	mediaUploadUrlBody,
} from "emdash/api/schemas";
import {
	extensionForMime,
	isConvertibleImageMime,
	isSupportedImageMime,
	isSupportedVideoMime,
	normalizeMimeType,
	replaceExtensionForMime,
	resolveMediaMimeType,
} from "../processing/mime.ts";
import {
	deleteMediaDerivatives,
	readImageDerivative,
	readMediaManifest,
	regenerateImageDerivatives,
	saveImageDerivatives,
	saveImageDerivativesWithMain,
	saveVideoDerivativesWithMain,
} from "../storage/derivatives.ts";
import type { EmDashMediaRuntimeLike, FocalPoint, ImageDerivativeName, MediaManifest, MediaUserLike } from "../types.ts";
import {
	MEDIA_UPLOAD_ALLOWLIST,
	addUrlToMedia,
	apiErrorResponse,
	apiSuccessResponse,
	matchesMimeAllowlist,
	parseJsonRequestBody,
	requireMediaEditOwnerPerm,
	requireMediaUploadPerm,
	resolveUploadAllowlist,
} from "./http.ts";

const WRAPPED_SYMBOL = Symbol.for("casa:media-handlers-wrapped");
const MEDIA_EDIT_ANY_ROLE = 40;
const SIGNED_UPLOAD_EXPIRES_IN_SECONDS = 3600;
const CONTENT_TYPE_RE = /^[a-z0-9][a-z0-9!#$&^+\-.]*\/[a-z0-9!#$&^+\-.]+(\s*;[^\r\n]*)?$/i;

interface RouteCacheLike {
	enabled?: boolean;
	invalidate?: (opts: { tags: string[] }) => Promise<void>;
}

async function readStorageBytes(storage: Pick<Storage, "download">, key: string, maxBytes?: number): Promise<Buffer> {
	const download = await storage.download(key);
	const reader = download.body.getReader();
	const chunks: Uint8Array[] = [];
	let total = 0;
	try {
		while (true) {
			const { done, value } = await reader.read();
			if (done) break;
			total += value.byteLength;
			if (maxBytes && total > maxBytes) {
				await reader.cancel().catch(() => undefined);
				throw new Error("UPLOAD_TOO_LARGE");
			}
			chunks.push(value);
		}
	} finally {
		reader.releaseLock();
	}
	return Buffer.concat(chunks.map((c) => Buffer.from(c)));
}

function decodeBase64(base64: string): Buffer {
	const cleaned = base64.replace(/\s+/g, "");
	return Buffer.from(cleaned, "base64");
}

function decodeThumbnail(thumbnail?: { contentType: string; data: string }): { bytes: Uint8Array; contentType: string } | undefined {
	if (!thumbnail?.data) return undefined;
	try {
		const bytes = decodeBase64(thumbnail.data);
		return bytes.byteLength > 0 ? { bytes: new Uint8Array(bytes), contentType: thumbnail.contentType } : undefined;
	} catch {
		return undefined;
	}
}

async function emitMediaAfterUpload(
	emdash: EmDashMediaRuntimeLike,
	item: MediaItem | null,
	actor?: { id: string; role: number; source?: string },
): Promise<void> {
	if (!item || !emdash?.hooks?.hasHooks?.("media:afterUpload") || !emdash.hooks.runMediaAfterUpload) return;
	const mediaItem = {
		id: item.id,
		filename: item.filename,
		mimeType: item.mimeType,
		size: item.size,
		url: addUrlToMedia(item).url,
		createdAt: item.createdAt,
	};
	try {
		await emdash.hooks.runMediaAfterUpload(mediaItem, actor);
	} catch (error) {
		console.error("[media-processor] media:afterUpload hook failed:", error);
	}
}

export interface ProcessedUploadPayload {
	filename: string;
	mimeType: string;
	size: number;
	width: number | null;
	height: number | null;
	storageKey: string;
	blurhash: string | null;
	dominantColor: string | null;
	manifest: MediaManifest | null;
}

export async function processAndSaveMediaForUpload({
	storage,
	id,
	original,
	filename,
	mimeType,
	focal = { x: 0.5, y: 0.5 },
	knownDimensions,
	thumbnail,
	placeholders = true,
	reuseStorageKey,
	cacheControl,
	ffmpeg,
}: {
	storage: Storage;
	id: string;
	original: Buffer | Uint8Array;
	filename: string;
	mimeType: string;
	focal?: FocalPoint | null;
	knownDimensions?: { width: number; height: number };
	thumbnail?: { bytes: Uint8Array; contentType: string };
	placeholders?: boolean;
	reuseStorageKey?: string;
	cacheControl?: string;
	ffmpeg?: string;
}): Promise<ProcessedUploadPayload> {
	const resolvedMime = resolveMediaMimeType(filename, mimeType);
	if (!resolvedMime) throw new Error("Unable to resolve media MIME type");

	const uploadedKeys: string[] = [];
	const resolveStorageKey = (targetMime: string) => {
		const ext = extensionForMime(targetMime, filename);
		if (reuseStorageKey && extname(reuseStorageKey).toLowerCase() === ext.toLowerCase()) {
			return reuseStorageKey;
		}
		return `${id}${ext}`;
	};

	try {
		if (isSupportedImageMime(resolvedMime)) {
			const targetMimePreview = isConvertibleImageMime(resolvedMime) ? "image/webp" : resolvedMime;
			const storageKey = resolveStorageKey(targetMimePreview);
			const { manifest, main } = await saveImageDerivativesWithMain(
				storage,
				id,
				original,
				resolvedMime,
				focal,
				{ storageKey },
			);
			await storage.upload({
				key: storageKey,
				body: main,
				contentType: manifest.mimeType,
				...(cacheControl ? { cacheControl } : {}),
			});
			if (storageKey !== reuseStorageKey) uploadedKeys.push(storageKey);

			const enriched = await enrichImageMetadata(new Uint8Array(main), manifest.mimeType, {
				knownDimensions:
					manifest.width && manifest.height
						? { width: manifest.width, height: manifest.height }
						: knownDimensions,
				placeholder: placeholders && thumbnail ? thumbnail : undefined,
				placeholders,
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
				manifest,
			};
		}

		if (isSupportedVideoMime(resolvedMime)) {
			const storageKey = resolveStorageKey("video/mp4");
			const { manifest, main } = await saveVideoDerivativesWithMain(
				storage,
				id,
				original,
				resolvedMime,
				{ ffmpeg, storageKey },
			);
			await storage.upload({
				key: storageKey,
				body: main,
				contentType: "video/mp4",
				...(cacheControl ? { cacheControl } : {}),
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
				manifest,
			};
		}

		const storageKey = resolveStorageKey(resolvedMime);
		await storage.upload({
			key: storageKey,
			body: original,
			contentType: resolvedMime,
			...(cacheControl ? { cacheControl } : {}),
		});
		if (storageKey !== reuseStorageKey) uploadedKeys.push(storageKey);
		const enriched = resolvedMime.startsWith("image/")
			? await enrichImageMetadata(new Uint8Array(original), resolvedMime, {
					knownDimensions,
					placeholder: placeholders && thumbnail ? thumbnail : undefined,
					placeholders,
				})
			: {};

		return {
			filename,
			mimeType: resolvedMime,
			size: original.byteLength,
			width: knownDimensions?.width ?? enriched.width ?? null,
			height: knownDimensions?.height ?? enriched.height ?? null,
			storageKey,
			blurhash: enriched.blurhash ?? null,
			dominantColor: enriched.dominantColor ?? null,
			manifest: null,
		};
	} catch (error) {
		await Promise.allSettled(uploadedKeys.map((key) => storage.delete(key)));
		await deleteMediaDerivatives(storage, id).catch(() => undefined);
		throw error;
	}
}

async function syncFocalPointDerivatives(storage: Storage, item: MediaItem): Promise<void> {
	if (!storage || !item) return;
	const focal: FocalPoint =
		typeof item.focalX === "number" && typeof item.focalY === "number"
			? { x: item.focalX, y: item.focalY }
			: { x: 0.5, y: 0.5 };
	const manifest = await readMediaManifest(storage, item.id);
	if (manifest) {
		if (manifest.kind === "video") return;
		await regenerateImageDerivatives(storage, item.id, focal);
		return;
	}
	if (!isSupportedImageMime(item.mimeType)) return;
	const original = await readStorageBytes(storage, item.storageKey);
	await saveImageDerivatives(storage, item.id, original, item.mimeType, focal, {
		storageKey: item.storageKey,
	});
}

export async function handleDirectUploadRequest({
	request,
	emdash,
	user,
	ffmpeg,
}: {
	request: Request;
	emdash: EmDashMediaRuntimeLike | undefined;
	user: MediaUserLike | undefined;
	ffmpeg?: string;
}): Promise<Response> {
	const denied = requireMediaUploadPerm(user);
	if (denied) return denied;
	if (!emdash?.db) return apiErrorResponse("NOT_CONFIGURED", "EmDash is not initialized", 500);
	if (!emdash?.storage) return apiErrorResponse("NO_STORAGE", "Storage not configured", 500);

	const rawMax = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
	if (!Number.isFinite(rawMax) || rawMax <= 0) {
		return apiErrorResponse("CONFIGURATION_ERROR", "Invalid maxUploadSize configuration", 500);
	}
	const maxUploadSize = rawMax;
	const contentLength = request.headers.get("Content-Length");
	if (contentLength && parseInt(contentLength, 10) > maxUploadSize) {
		return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
	}

	try {
		const formData = await readRequestFormData(request, multipartBudget(maxUploadSize));
		const fileEntry = formData.get("file");
		const file = fileEntry instanceof File ? fileEntry : null;
		if (!file) return apiErrorResponse("NO_FILE", "No file provided", 400);

		const deduplicateResult = mediaUploadDeduplicateForm.safeParse(formData.get("deduplicate") ?? undefined);
		if (!deduplicateResult.success) {
			return apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400);
		}
		const ensureUniqueFilenameResult = mediaUploadEnsureUniqueFilenameForm.safeParse(
			formData.get("ensureUniqueFilename") ?? undefined,
		);
		if (!ensureUniqueFilenameResult.success) {
			return apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400);
		}

		const folderEntry = formData.get("folderId");
		let folderId: string | null | undefined;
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
			alt: formData.get("alt") ?? undefined,
			caption: formData.get("caption") ?? undefined,
		});
		if (!metadataResult.success) {
			return apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400);
		}

		const fieldIdEntry = formData.get("fieldId");
		const fieldId = typeof fieldIdEntry === "string" && fieldIdEntry.length > 0 ? fieldIdEntry : null;
		const blockTypeEntry = formData.get("blockType");
		const blockVersionEntry = formData.get("blockVersion");
		const blockType = typeof blockTypeEntry === "string" ? blockTypeEntry : undefined;
		const blockVersion = typeof blockVersionEntry === "string" ? Number(blockVersionEntry) : undefined;
		const allowlist = await resolveUploadAllowlist(emdash.db, fieldId, blockType, blockVersion);

		let mimeType = resolveMediaMimeType(file.name, file.type);
		if (!mimeType || !matchesMimeAllowlist(mimeType, allowlist)) {
			return apiErrorResponse("INVALID_TYPE", "File type not allowed", 400);
		}
		if (file.size > maxUploadSize) {
			return apiErrorResponse(
				"PAYLOAD_TOO_LARGE",
				`File exceeds maximum size of ${formatFileSize(maxUploadSize)}`,
				413,
			);
		}

		const original = Buffer.from(await file.arrayBuffer());
		const contentHash = await computeContentHash(new Uint8Array(original));
		const repo = new MediaRepository(emdash.db);
		if (deduplicateResult.data) {
			const existing = await repo.findByContentHash(contentHash);
			if (existing) {
				return apiSuccessResponse({ item: addUrlToMedia(existing), deduplicated: true });
			}
		}

		let candidateFilename = ensureUniqueFilenameResult.data
			? await repo.findAvailableFilename(file.name)
			: file.name;

		if (emdash.hooks?.hasHooks?.("media:beforeUpload") && emdash.hooks.runMediaBeforeUpload) {
			try {
				const hookResult = await emdash.hooks.runMediaBeforeUpload({
					name: candidateFilename,
					type: mimeType,
					size: original.byteLength,
				});
				candidateFilename = hookResult.file.name;
				mimeType = normalizeMimeType(hookResult.file.type) || mimeType;
			} catch {
				return apiErrorResponse("VALIDATION_ERROR", "Invalid media:beforeUpload result", 400);
			}
		}

		const widthEntry = formData.get("width");
		const heightEntry = formData.get("height");
		const parsedW = typeof widthEntry === "string" ? parseInt(widthEntry, 10) : NaN;
		const parsedH = typeof heightEntry === "string" ? parseInt(heightEntry, 10) : NaN;
		const knownDimensions =
			Number.isFinite(parsedW) && parsedW > 0 && Number.isFinite(parsedH) && parsedH > 0
				? { width: parsedW, height: parsedH }
				: undefined;
		const thumbEntry = formData.get("thumbnail");
		const thumbFile = thumbEntry instanceof File ? thumbEntry : null;
		const placeholdersEnabled = emdash.config?.imagePlaceholders ?? true;
		const thumbnail =
			placeholdersEnabled && thumbFile
				? { bytes: new Uint8Array(await thumbFile.arrayBuffer()), contentType: thumbFile.type }
				: undefined;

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
			ffmpeg,
		});

		const finalFilename = ensureUniqueFilenameResult.data
			? await repo.findAvailableFilename(processed.filename)
			: processed.filename;
		const now = new Date().toISOString();

		try {
			await emdash.db
				.insertInto("media")
				.values({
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
					folder_id: folderId ?? null,
				})
				.execute();
		} catch (dbError) {
			await Promise.allSettled([
				emdash.storage.delete(processed.storageKey),
				deleteMediaDerivatives(emdash.storage, id),
			]);
			throw dbError;
		}

		const item = await repo.findById(id);
		await emitMediaAfterUpload(
			emdash,
			item,
			user?.id && typeof user.role === "number" ? { id: user.id, role: user.role, source: "api" } : undefined,
		);
		if (!item) return apiErrorResponse("UPLOAD_ERROR", "Created media item could not be loaded", 500);
		return apiSuccessResponse({ item: addUrlToMedia(item) }, 201);
	} catch (error) {
		if (error instanceof BodyTooLargeError) {
			return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
		}
		console.error("[media-processor] Upload failed:", error);
		return apiErrorResponse(
			"UPLOAD_ERROR",
			error instanceof Error ? error.message : "Upload failed",
			500,
		);
	}
}

export async function handleUploadUrlRequest({
	request,
	emdash,
	user,
}: {
	request: Request;
	emdash: EmDashMediaRuntimeLike | undefined;
	user: MediaUserLike | undefined;
}): Promise<Response> {
	const denied = requireMediaUploadPerm(user);
	if (denied) return denied;
	if (!emdash?.storage) {
		return apiErrorResponse("NO_STORAGE", "Storage not configured.", 501);
	}
	if (!emdash?.db) return apiErrorResponse("NOT_CONFIGURED", "EmDash is not initialized", 500);

	const maxSize = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
	if (!Number.isFinite(maxSize) || maxSize <= 0) {
		return apiErrorResponse("CONFIGURATION_ERROR", "Invalid maxUploadSize configuration", 500);
	}

	const parsed = await parseJsonRequestBody(request, mediaUploadUrlBody(maxSize));
	if (parsed.error) return parsed.error;
	const body = parsed.data;

	let beforeUploadFile = {
		name: body.filename,
		type: body.contentType,
		size: body.size,
	};
	if (emdash.hooks?.hasHooks?.("media:beforeUpload") && emdash.hooks.runMediaBeforeUpload) {
		try {
			const hookResult = await emdash.hooks.runMediaBeforeUpload(beforeUploadFile);
			beforeUploadFile = {
				name: hookResult.file.name,
				type: hookResult.file.type,
				size: body.size,
			};
		} catch {
			return apiErrorResponse("VALIDATION_ERROR", "Invalid media:beforeUpload result", 400);
		}
	}

	const mimeType = resolveMediaMimeType(beforeUploadFile.name, beforeUploadFile.type);
	const allowlist = await resolveUploadAllowlist(
		emdash.db,
		body.fieldId ?? null,
		body.blockType,
		body.blockVersion,
	);
	if (!mimeType || !matchesMimeAllowlist(mimeType, allowlist)) {
		return apiErrorResponse("INVALID_TYPE", "File type not allowed", 400);
	}

	const repo = new MediaRepository(emdash.db);
	if (body.deduplicate !== false && body.contentHash && body.size > 0) {
		const existing = await repo.findByContentHash(body.contentHash);
		if (existing && existing.size === body.size) {
			return apiSuccessResponse({
				existing: true,
				mediaId: existing.id,
				storageKey: existing.storageKey,
				url: addUrlToMedia(existing).url,
			});
		}
	}

	const filename = body.ensureUniqueFilename
		? await repo.findAvailableFilename(beforeUploadFile.name)
		: beforeUploadFile.name;
	const storageKey = `${ulid()}${extname(filename) || extensionForMime(mimeType)}`;

	let signedUrl: Awaited<ReturnType<Storage["getSignedUploadUrl"]>> | null = null;
	try {
		signedUrl = await emdash.storage.getSignedUploadUrl({
			key: storageKey,
			contentType: mimeType,
			size: body.size,
			expiresIn: SIGNED_UPLOAD_EXPIRES_IN_SECONDS,
		});
	} catch (error) {
		if (!(error && typeof error === "object" && "code" in error && error.code === "NOT_SUPPORTED")) {
			throw error;
		}
	}

	const mediaItem = await repo.createPending({
		filename,
		mimeType,
		size: body.size,
		storageKey,
		authorId: user?.id,
		folderId: body.folderId,
	});

	return apiSuccessResponse({
		uploadUrl: signedUrl?.url ?? `/_emdash/api/media/${mediaItem.id}/upload`,
		method: signedUrl?.method ?? "PUT",
		headers: signedUrl?.headers ?? {
			"Content-Type": mimeType,
			"X-EmDash-Request": "1",
		},
		mediaId: mediaItem.id,
		storageKey,
		expiresAt: signedUrl?.expiresAt ?? new Date(Date.now() + 3600 * 1000).toISOString(),
	});
}

export async function handleConfirmUploadRequest({
	id,
	request,
	emdash,
	user,
	ffmpeg,
}: {
	id: string;
	request: Request;
	emdash: EmDashMediaRuntimeLike | undefined;
	user: MediaUserLike | undefined;
	ffmpeg?: string;
}): Promise<Response> {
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

	const role = typeof user?.role === "number" ? user.role : 0;
	if (role < MEDIA_EDIT_ANY_ROLE && (existing.authorId ?? "") !== (user?.id ?? "")) {
		return apiErrorResponse("FORBIDDEN", "Insufficient permissions", 403);
	}
	if (existing.status === "ready") {
		await repo.deleteUploadAttempt(existing.storageKey).catch(() => undefined);
		return apiSuccessResponse({ item: addUrlToMedia(existing) });
	}
	if (existing.status !== "pending") {
		return apiErrorResponse("INVALID_STATE", `Media item is not pending: ${existing.status}`, 400);
	}
	if (body.size !== undefined && existing.size !== null && body.size !== existing.size) {
		return apiErrorResponse("UPLOAD_SIZE_MISMATCH", "Confirmed size does not match the pending media item", 400);
	}

	const exists = await emdash.storage.exists(existing.storageKey);
	if (!exists) {
		await repo.markFailed(id, existing.storageKey);
		return apiErrorResponse("FILE_NOT_FOUND", "File was not uploaded to storage", 400);
	}

	const maxSize = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
	const original = await readStorageBytes(emdash.storage, existing.storageKey, maxSize);
	if (existing.size !== null && original.byteLength !== existing.size) {
		return apiErrorResponse("UPLOAD_SIZE_MISMATCH", "Stored file size does not match the pending media item", 400);
	}

	const contentHash = await computeContentHash(new Uint8Array(original));
	const knownDimensions =
		body.width != null && body.height != null ? { width: body.width, height: body.height } : undefined;
	const placeholdersEnabled = emdash.config?.imagePlaceholders ?? true;
	const thumbnail = placeholdersEnabled ? decodeThumbnail(body.thumbnail) : undefined;

	const processed = await processAndSaveMediaForUpload({
		storage: emdash.storage,
		id,
		original,
		filename: existing.filename,
		mimeType: existing.mimeType,
		knownDimensions,
		thumbnail,
		placeholders: placeholdersEnabled,
		ffmpeg,
	});

	const updated = await emdash.db
		.updateTable("media")
		.set({
			filename: processed.filename,
			mime_type: processed.mimeType,
			size: processed.size,
			width: processed.width,
			height: processed.height,
			storage_key: processed.storageKey,
			content_hash: contentHash,
			blurhash: processed.blurhash,
			dominant_color: processed.dominantColor,
			status: "ready",
		})
		.where("id", "=", id)
		.where("status", "=", "pending")
		.executeTakeFirst();

	if (Number(updated.numUpdatedRows ?? 0) === 0) {
		await Promise.allSettled([
			emdash.storage.delete(processed.storageKey),
			deleteMediaDerivatives(emdash.storage, id),
		]);
		const current = await repo.findById(id);
		if (current?.status === "ready") return apiSuccessResponse({ item: addUrlToMedia(current) });
		return apiErrorResponse("INVALID_STATE", "Media item changed during confirmation", 409);
	}

	if (existing.storageKey !== processed.storageKey) {
		await emdash.storage.delete(existing.storageKey).catch(() => undefined);
	}
	await repo.deleteUploadAttempt(existing.storageKey).catch(() => undefined);

	const item = await repo.findById(id);
	await emitMediaAfterUpload(
		emdash,
		item,
		user?.id && typeof user.role === "number" ? { id: user.id, role: user.role, source: "api" } : undefined,
	);
	if (!item) return apiErrorResponse("CONFIRM_ERROR", "Confirmed media item could not be loaded", 500);
	return apiSuccessResponse({ item: addUrlToMedia(item) });
}

export async function handleReplaceMediaRequest({
	id,
	request,
	emdash,
	user,
	cache,
	ffmpeg,
}: {
	id: string;
	request: Request;
	emdash: EmDashMediaRuntimeLike | undefined;
	user: MediaUserLike | undefined;
	cache?: RouteCacheLike;
	ffmpeg?: string;
}): Promise<Response> {
	if (!user) return apiErrorResponse("UNAUTHORIZED", "Authentication required", 401);
	if (!id) return apiErrorResponse("INVALID_REQUEST", "Media ID required", 400);
	if (!emdash?.db || !emdash?.handleMediaGet) {
		return apiErrorResponse("NOT_CONFIGURED", "EmDash is not initialized", 500);
	}
	if (!emdash.storage) return apiErrorResponse("NO_STORAGE", "Storage not configured", 500);

	const getResult = await emdash.handleMediaGet(id);
	if (!getResult.success || !getResult.data?.item) {
		return apiErrorResponse("NOT_FOUND", "Media item not found", 404);
	}
	const media = getResult.data.item;
	const ownerDenied = requireMediaEditOwnerPerm(user, media.authorId ?? "");
	if (ownerDenied) return ownerDenied;
	if (media.status !== "ready") {
		return apiErrorResponse("INVALID_STATE", "Only ready media can be replaced", 400);
	}

	const sourceIsImage = isSupportedImageMime(media.mimeType) || normalizeMimeType(media.mimeType).startsWith("image/");
	const sourceIsVideo = isSupportedVideoMime(media.mimeType);
	if (!sourceIsImage && !sourceIsVideo) {
		return apiErrorResponse("INVALID_TYPE", "Media type cannot be replaced", 400);
	}

	const rawMax = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
	const maxUploadSize = Number.isFinite(rawMax) && rawMax > 0 ? rawMax : DEFAULT_MAX_UPLOAD_SIZE;
	const contentLength = request.headers.get("Content-Length");
	if (contentLength && parseInt(contentLength, 10) > maxUploadSize) {
		return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
	}

	try {
		const formData = await readRequestFormData(request, multipartBudget(maxUploadSize));
		const fileEntry = formData.get("file");
		const file = fileEntry instanceof File ? fileEntry : null;
		if (!file) return apiErrorResponse("NO_FILE", "No file provided", 400);
		if (file.size === 0) return apiErrorResponse("VALIDATION_ERROR", "Replacement file is empty", 400);
		if (file.size > maxUploadSize) return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);

		const replacementMime = resolveMediaMimeType(file.name, file.type);
		if (sourceIsImage && !isSupportedImageMime(replacementMime)) {
			return apiErrorResponse("INVALID_TYPE", "Replacement file must be a supported image", 400);
		}
		if (sourceIsVideo && !isSupportedVideoMime(replacementMime)) {
			return apiErrorResponse("INVALID_TYPE", "Replacement file must be a supported video", 400);
		}

		const metadataResult = mediaReplaceMetadataForm.safeParse({
			width: formData.get("width"),
			height: formData.get("height"),
		});
		const knownDimensions = metadataResult.success
			? { width: metadataResult.data.width, height: metadataResult.data.height }
			: undefined;

		const original = Buffer.from(await file.arrayBuffer());
		const contentHash = await computeContentHash(new Uint8Array(original));
		const placeholdersEnabled = emdash.config?.imagePlaceholders ?? true;

		const processed = await processAndSaveMediaForUpload({
			storage: emdash.storage,
			id,
			original,
			filename: media.filename,
			mimeType: replacementMime,
			focal: { x: 0.5, y: 0.5 },
			knownDimensions,
			placeholders: placeholdersEnabled,
			reuseStorageKey: media.storageKey,
			cacheControl: MUTABLE_MEDIA_CACHE_CONTROL,
			ffmpeg,
		});

		await emdash.db
			.updateTable("media")
			.set({
				mime_type: processed.mimeType,
				size: processed.size,
				width: processed.width,
				height: processed.height,
				storage_key: processed.storageKey,
				content_hash: contentHash,
				blurhash: processed.blurhash,
				dominant_color: processed.dominantColor,
				focal_x: null,
				focal_y: null,
			})
			.where("id", "=", id)
			.where("status", "=", "ready")
			.execute();

		if (processed.storageKey !== media.storageKey) {
			await emdash.storage.delete(media.storageKey).catch(() => undefined);
		}

		if (cache?.enabled && cache.invalidate) {
			const tags: string[] = [];
			if (isRouteCachedMedia(media.storageKey, media.mimeType)) tags.push(mediaCacheTag(media.storageKey));
			if (isRouteCachedMedia(processed.storageKey, processed.mimeType)) tags.push(mediaCacheTag(processed.storageKey));
			if (tags.length > 0) await cache.invalidate({ tags });
		}

		const updated = await new MediaRepository(emdash.db).findById(id);
		await emitMediaAfterUpload(
			emdash,
			updated,
			user?.id && typeof user.role === "number" ? { id: user.id, role: user.role, source: "api" } : undefined,
		);
		if (!updated) return apiErrorResponse("MEDIA_REPLACE_ERROR", "Replaced media item could not be loaded", 500);
		return apiSuccessResponse({ item: addUrlToMedia(updated) });
	} catch (error) {
		if (error instanceof BodyTooLargeError) {
			return apiErrorResponse("PAYLOAD_TOO_LARGE", "Upload too large", 413);
		}
		console.error("[media-processor] Replace failed:", error);
		return apiErrorResponse("MEDIA_REPLACE_ERROR", "Failed to replace media", 500);
	}
}

export async function handleVariantRequest({
	request,
	storage,
}: {
	request: Request;
	storage: Storage | null | undefined;
}): Promise<Response> {
	if (!storage) return apiErrorResponse("NO_STORAGE", "Storage not configured", 500);
	const url = new URL(request.url);
	const id = url.searchParams.get("id") ?? "";
	const name = (url.searchParams.get("name") ?? "main") as ImageDerivativeName;
	if (!id) return apiErrorResponse("INVALID_REQUEST", "Media ID required", 400);

	try {
		const result = await readImageDerivative(storage, id, name);
		if (isNotModified(request, result.size, result.lastModified, name)) {
			await result.body?.cancel?.().catch(() => undefined);
			return new Response(null, {
				status: 304,
				headers: {
					"Content-Type": result.contentType,
					"Cache-Control": MUTABLE_MEDIA_CACHE_CONTROL,
					...validatorHeaders(result.size, result.lastModified, name),
				},
			});
		}
		const headers: Record<string, string> = {
			"Content-Type": result.contentType,
			"Cache-Control": MUTABLE_MEDIA_CACHE_CONTROL,
			...storedMediaProtectionHeaders(result.contentType),
			...validatorHeaders(result.size, result.lastModified, name),
		};
		if (result.size) headers["Content-Length"] = String(result.size);
		if (request.method === "HEAD") {
			await result.body?.cancel?.().catch(() => undefined);
			return new Response(null, { status: 200, headers });
		}
		return new Response(result.body, { status: 200, headers });
	} catch (error) {
		const msg = error instanceof Error ? error.message : "";
		if (/Invalid media ID|Invalid derivative name/i.test(msg)) {
			return apiErrorResponse("INVALID_REQUEST", msg, 400);
		}
		return apiErrorResponse("NOT_FOUND", "Variant not found", 404);
	}
}

export function wrapEmDashHandlers(
	emdash: EmDashMediaRuntimeLike,
	{ cache, ffmpeg }: { cache?: RouteCacheLike; ffmpeg?: string } = {},
): EmDashMediaRuntimeLike {
	if (!emdash || emdash[WRAPPED_SYMBOL]) return emdash;
	emdash[WRAPPED_SYMBOL] = true;

	const originalUpdate = emdash.handleMediaUpdate?.bind(emdash);
	if (originalUpdate) {
		emdash.handleMediaUpdate = async (id, input) => {
			const result = await originalUpdate(id, input);
			if (
				result?.success &&
				result.data?.item &&
				emdash.storage &&
				input &&
				input.focalX !== undefined &&
				input.focalY !== undefined
			) {
				await syncFocalPointDerivatives(emdash.storage, result.data.item);
				if (
					cache?.enabled &&
					cache.invalidate &&
					isRouteCachedMedia(result.data.item.storageKey, result.data.item.mimeType)
				) {
					await cache.invalidate({ tags: [mediaCacheTag(result.data.item.storageKey)] });
				}
			}
			return result;
		};
	}

	const originalDelete = emdash.handleMediaDelete?.bind(emdash);
	if (originalDelete) {
		emdash.handleMediaDelete = async (id) => {
			const result = await originalDelete(id);
			if (result?.success && emdash.storage) {
				await deleteMediaDerivatives(emdash.storage, id);
			}
			return result;
		};
	}

	const originalUpload = emdash.handleMediaUpload?.bind(emdash);
	if (originalUpload) {
		emdash.handleMediaUpload = async (input, actor) => {
			if (!emdash.storage || !emdash.db) return originalUpload(input, actor);
			if (!input?.base64 || !input?.contentType) {
				return { success: false as const, error: { code: "VALIDATION_ERROR", message: "base64 and contentType are required" } };
			}
			let mimeType = resolveMediaMimeType(input.filename, input.contentType);
			if (!CONTENT_TYPE_RE.test(mimeType || "") || !matchesMimeAllowlist(mimeType, MEDIA_UPLOAD_ALLOWLIST)) {
				return { success: false as const, error: { code: "INVALID_TYPE", message: "File type not allowed" } };
			}
			const original = decodeBase64(input.base64);
			const rawMax = input.maxUploadSize ?? emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
			if (original.byteLength > rawMax) {
				return {
					success: false as const,
					error: { code: "PAYLOAD_TOO_LARGE", message: `File exceeds maximum size of ${formatFileSize(rawMax)}` },
				};
			}
			let filename = input.filename;
			if (emdash.hooks?.hasHooks?.("media:beforeUpload") && emdash.hooks.runMediaBeforeUpload) {
				const hookRes = await emdash.hooks.runMediaBeforeUpload({ name: filename, type: mimeType, size: original.byteLength });
				filename = hookRes.file.name;
				mimeType = normalizeMimeType(hookRes.file.type) || mimeType;
			}
			const contentHash = await computeContentHash(new Uint8Array(original));
			const repo = new MediaRepository(emdash.db);
			const existing = await repo.findByContentHash(contentHash);
			if (existing) {
				return { success: true as const, data: { item: addUrlToMedia(existing), deduplicated: true } };
			}
			const id = ulid();
			const processed = await processAndSaveMediaForUpload({
				storage: emdash.storage,
				id,
				original,
				filename,
				mimeType,
				placeholders: input.placeholders ?? emdash.config?.imagePlaceholders ?? true,
				ffmpeg,
			});
			try {
				await emdash.db
					.insertInto("media")
					.values({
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
						created_at: new Date().toISOString(),
						author_id: input.authorId ?? null,
						folder_id: null,
					})
					.execute();
			} catch (dbError) {
				await Promise.allSettled([
					emdash.storage.delete(processed.storageKey),
					deleteMediaDerivatives(emdash.storage, id),
				]);
				throw dbError;
			}
			const item = await repo.findById(id);
			await emitMediaAfterUpload(emdash, item, actor);
			if (!item) {
				return { success: false as const, error: { code: "UPLOAD_ERROR", message: "Created media item could not be loaded" } };
			}
			return { success: true as const, data: { item: addUrlToMedia(item) } };
		};
	}

	const originalRegister = emdash.handleMediaRegisterUpload?.bind(emdash);
	if (originalRegister) {
		emdash.handleMediaRegisterUpload = async (input, actor) => {
			if (!emdash.storage || !emdash.db) return originalRegister(input, actor);
			const repo = new MediaRepository(emdash.db);
			const pending = await repo.findPendingByStorageKey(input.storageKey);
			if (!pending) return originalRegister(input, actor);
			if ((pending.authorId ?? null) !== (input.authorId ?? null)) return originalRegister(input, actor);
			if (!(await emdash.storage.exists(input.storageKey))) return originalRegister(input, actor);
			const maxSize = emdash.config?.maxUploadSize ?? DEFAULT_MAX_UPLOAD_SIZE;
			const original = await readStorageBytes(emdash.storage, input.storageKey, maxSize);
			if (pending.size !== null && original.byteLength !== pending.size) {
				return { success: false as const, error: { code: "UPLOAD_SIZE_MISMATCH", message: "Stored file size does not match the pending upload" } };
			}
			const contentHash = await computeContentHash(new Uint8Array(original));
			const processed = await processAndSaveMediaForUpload({
				storage: emdash.storage,
				id: pending.id,
				original,
				filename: pending.filename,
				mimeType: pending.mimeType,
				placeholders: emdash.config?.imagePlaceholders ?? true,
				ffmpeg,
			});
			await emdash.db
				.updateTable("media")
				.set({
					filename: processed.filename,
					mime_type: processed.mimeType,
					size: processed.size,
					width: processed.width,
					height: processed.height,
					storage_key: processed.storageKey,
					content_hash: contentHash,
					blurhash: processed.blurhash,
					dominant_color: processed.dominantColor,
					status: "ready",
				})
				.where("id", "=", pending.id)
				.where("status", "=", "pending")
				.execute();
			if (input.storageKey !== processed.storageKey) {
				await emdash.storage.delete(input.storageKey).catch(() => undefined);
			}
			await repo.deleteUploadAttempt(input.storageKey).catch(() => undefined);
			const item = await repo.findById(pending.id);
			await emitMediaAfterUpload(emdash, item, actor);
			if (!item) {
				return { success: false as const, error: { code: "MEDIA_REGISTER_ERROR", message: "Registered media item could not be loaded" } };
			}
			return { success: true as const, data: { item: addUrlToMedia(item) } };
		};
	}

	return emdash;
}
