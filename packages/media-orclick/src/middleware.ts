import type { MiddlewareHandler } from "astro";
import {
	handleConfirmUploadRequest,
	handleDirectUploadRequest,
	handleReplaceMediaRequest,
	handleUploadUrlRequest,
	handleVariantRequest,
	wrapEmDashHandlers,
} from "./runtime/service.ts";
import type { EmDashMediaRuntimeLike, MediaMiddlewareOptions, MediaUserLike } from "./types.ts";

function stripTrailingSlash(pathname: string): string {
	return pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export interface MediaMiddlewareContextLike {
	request: Request;
	url: URL;
	cache?: { enabled?: boolean; invalidate?: (opts: { tags: string[] }) => Promise<void> };
	locals: {
		emdash?: EmDashMediaRuntimeLike;
		user?: MediaUserLike;
	};
}

export function createMediaHandler(options: MediaMiddlewareOptions = {}) {
	const ffmpeg = options.ffmpeg;

	return async (context: MediaMiddlewareContextLike, next: () => Promise<Response>): Promise<Response> => {
		const emdash = context.locals.emdash;
		if (emdash) {
			wrapEmDashHandlers(emdash, { cache: context.cache, ffmpeg });
		}

		const pathname = stripTrailingSlash(context.url.pathname);
		const method = context.request.method.toUpperCase();

		if (pathname === "/_emdash/api/media" && method === "POST") {
			return handleDirectUploadRequest({
				request: context.request,
				emdash,
				user: context.locals.user,
				ffmpeg,
			});
		}

		if (pathname === "/_emdash/api/media/upload-url" && method === "POST") {
			return handleUploadUrlRequest({
				request: context.request,
				emdash,
				user: context.locals.user,
			});
		}

		const confirmMatch = pathname.match(/^\/_emdash\/api\/media\/([^/]+)\/confirm$/);
		if (confirmMatch && method === "POST") {
			return handleConfirmUploadRequest({
				id: decodeURIComponent(confirmMatch[1]),
				request: context.request,
				emdash,
				user: context.locals.user,
				ffmpeg,
			});
		}

		const replaceMatch = pathname.match(/^\/_emdash\/api\/media\/([^/]+)\/replace$/);
		if (replaceMatch && method === "PUT") {
			return handleReplaceMediaRequest({
				id: decodeURIComponent(replaceMatch[1]),
				request: context.request,
				emdash,
				user: context.locals.user,
				cache: context.cache,
				ffmpeg,
			});
		}

		if (
			pathname === "/_emdash/api/plugins/media-processor/variant" &&
			(method === "GET" || method === "HEAD")
		) {
			return handleVariantRequest({
				request: context.request,
				storage: emdash?.storage,
			});
		}

		return next();
	};
}

export function createMediaMiddleware(options: MediaMiddlewareOptions = {}): MiddlewareHandler {
	const handler = createMediaHandler(options);
	return (context, next) => handler(context as unknown as MediaMiddlewareContextLike, next);
}
