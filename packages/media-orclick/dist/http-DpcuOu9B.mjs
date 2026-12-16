import { l as normalizeMimeType } from "./image-BPbMOjbS.mjs";

//#region src/runtime/http.ts
const MEDIA_UPLOAD_ROLE = 20;
const MEDIA_EDIT_OWN_ROLE = 30;
const MEDIA_EDIT_ANY_ROLE = 40;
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
	if (role >= MEDIA_EDIT_ANY_ROLE) return null;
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
export { matchesMimeAllowlist as a, requireMediaUploadPerm as c, apiSuccessResponse as i, resolveUploadAllowlist as l, addUrlToMedia as n, parseJsonRequestBody as o, apiErrorResponse as r, requireMediaEditOwnerPerm as s, MEDIA_UPLOAD_ALLOWLIST as t };