import type { MediaItem } from "emdash";
import type { EmDashMediaRuntimeLike, MediaUserLike } from "../types.ts";
import { normalizeMimeType } from "../processing/mime.ts";

const MEDIA_UPLOAD_ROLE = 20;
const MEDIA_EDIT_OWN_ROLE = 30;
const MEDIA_EDIT_ANY_ROLE = 40;

export const MEDIA_UPLOAD_ALLOWLIST: readonly string[] = [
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
	"application/pdf",
];

export function jsonResponse(payload: unknown, status = 200): Response {
	return new Response(JSON.stringify(payload), {
		status,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": "private, no-store",
		},
	});
}

export function apiSuccessResponse(data: unknown, status = 200): Response {
	return jsonResponse({ success: true, data }, status);
}

export function apiErrorResponse(
	code: string,
	message: string,
	status = 400,
	details?: Record<string, unknown>,
): Response {
	return jsonResponse(
		{
			success: false,
			error: { code, message, ...(details ? { details } : {}) },
		},
		status,
	);
}

export function requireMediaUploadPerm(user: MediaUserLike | null | undefined): Response | null {
	if (!user) return apiErrorResponse("UNAUTHORIZED", "Authentication required", 401);
	if (typeof user.role !== "number" || user.role < MEDIA_UPLOAD_ROLE) {
		return apiErrorResponse("FORBIDDEN", "Insufficient permissions", 403);
	}
	return null;
}

export function requireMediaEditOwnerPerm(
	user: MediaUserLike | null | undefined,
	authorId: string,
): Response | null {
	if (!user) return apiErrorResponse("UNAUTHORIZED", "Authentication required", 401);
	const role = typeof user.role === "number" ? user.role : 0;
	if (role >= MEDIA_EDIT_ANY_ROLE) return null;
	if (role >= MEDIA_EDIT_OWN_ROLE && authorId && user.id === authorId) return null;
	return apiErrorResponse("FORBIDDEN", "Insufficient permissions", 403);
}

export function matchesMimeAllowlist(mimeType: string, allowlist: readonly string[]): boolean {
	const normalized = normalizeMimeType(mimeType);
	for (const entry of allowlist) {
		if (!entry || !entry.includes("/")) continue;
		const target = normalizeMimeType(entry);
		if (target.endsWith("/")) {
			if (normalized.startsWith(target)) return true;
		} else if (normalized === target) {
			return true;
		}
	}
	return false;
}

export function addUrlToMedia<T extends Pick<MediaItem, "storageKey">>(item: T): T & { url: string } {
	return {
		...item,
		url: `/_emdash/api/media/file/${item.storageKey}`,
	};
}

export async function parseJsonRequestBody<T>(
	request: Request,
	schema: { safeParse: (input: unknown) => { success: true; data: T } | { success: false; error: { issues: Array<{ path: Array<PropertyKey>; message: string }> } } },
	fallback?: unknown,
): Promise<{ data: T; error?: undefined } | { data?: undefined; error: Response }> {
	const text = await request.text();
	let parsed: unknown;
	if (!text.trim()) {
		if (fallback !== undefined) parsed = fallback;
		else return { error: apiErrorResponse("INVALID_JSON", "Request body is required", 400) };
	} else {
		try {
			parsed = JSON.parse(text);
		} catch {
			return { error: apiErrorResponse("INVALID_JSON", "Invalid JSON body", 400) };
		}
	}
	const result = schema.safeParse(parsed);
	if (!result.success) {
		return {
			error: apiErrorResponse("VALIDATION_ERROR", "Invalid request data", 400, {
				issues: result.error.issues.map((issue) => ({
					path: issue.path.map(String).join("."),
					message: issue.message,
				})),
			}),
		};
	}
	return { data: result.data };
}

interface ValidationSchemaLike {
	allowedMimeTypes?: unknown;
	subFields?: Array<{ slug?: string; validation?: { allowedMimeTypes?: unknown } }>;
}

export async function resolveUploadAllowlist(
	db: EmDashMediaRuntimeLike["db"] | undefined,
	fieldId: string | null,
	blockType?: string,
	blockVersion?: number,
): Promise<readonly string[]> {
	if (!fieldId || !db) return MEDIA_UPLOAD_ALLOWLIST;
	try {
		if (fieldId.includes(":")) {
			const parts = fieldId.split(":");
			const outerId = parts.shift();
			const slug = parts.pop();
			if (!outerId || !slug || !blockType || !blockVersion) return MEDIA_UPLOAD_ALLOWLIST;
			const bt = await db
				.selectFrom("_emdash_block_types")
				.select("id")
				.where("slug", "=", blockType)
				.executeTakeFirst();
			if (!bt?.id) return MEDIA_UPLOAD_ALLOWLIST;
			const btv = await db
				.selectFrom("_emdash_block_type_versions")
				.select("fields")
				.where("block_type_id", "=", bt.id)
				.where("version", "=", blockVersion)
				.executeTakeFirst();
			if (!btv?.fields) return MEDIA_UPLOAD_ALLOWLIST;
			const fields = JSON.parse(btv.fields) as Array<{ slug?: string; validation?: ValidationSchemaLike }>;
			const [fieldSlug, subSlug] = slug.split(".");
			const field = Array.isArray(fields) ? fields.find((f) => f.slug === fieldSlug) : undefined;
			const list = subSlug
				? field?.validation?.subFields?.find((sf) => sf.slug === subSlug)?.validation?.allowedMimeTypes
				: field?.validation?.allowedMimeTypes;
			if (Array.isArray(list) && list.length > 0 && list.every((item): item is string => typeof item === "string")) {
				return list;
			}
			return MEDIA_UPLOAD_ALLOWLIST;
		}
		const [outerId, subSlug] = fieldId.split(".");
		if (!outerId) return MEDIA_UPLOAD_ALLOWLIST;
		const row = await db
			.selectFrom("_emdash_fields")
			.select(["type", "validation"])
			.where("id", "=", outerId)
			.executeTakeFirst();
		if (!row?.validation) return MEDIA_UPLOAD_ALLOWLIST;
		const validation = JSON.parse(row.validation) as ValidationSchemaLike;
		const list = subSlug
			? validation?.subFields?.find((sf) => sf.slug === subSlug)?.validation?.allowedMimeTypes
			: validation?.allowedMimeTypes;
		if (Array.isArray(list) && list.length > 0 && list.every((item): item is string => typeof item === "string")) {
			return list;
		}
	} catch {
		// Fall back to global allowlist if field lookup fails.
	}
	return MEDIA_UPLOAD_ALLOWLIST;
}
