import "./image-BPbMOjbS.mjs";
import "./derivatives-s6jAYX3u.mjs";
import "./http-DpcuOu9B.mjs";
import { handleConfirmUploadRequest, handleDirectUploadRequest, handleReplaceMediaRequest, handleUploadUrlRequest, handleVariantRequest, wrapEmDashHandlers } from "./service.mjs";

//#region src/middleware.ts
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