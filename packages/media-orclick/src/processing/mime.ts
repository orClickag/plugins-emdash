import { extname } from "node:path";

const MIME_ALIASES: Readonly<Record<string, string>> = {
	"image/jpg": "image/jpeg",
	"image/tif": "image/tiff",
};

const EXTENSION_MIME_MAP: Readonly<Record<string, string>> = {
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".avif": "image/avif",
	".tif": "image/tiff",
	".tiff": "image/tiff",
	".gif": "image/gif",
	".webp": "image/webp",
	".svg": "image/svg+xml",
	".mp4": "video/mp4",
	".m4v": "video/mp4",
	".mov": "video/quicktime",
	".webm": "video/webm",
	".mkv": "video/x-matroska",
	".avi": "video/x-msvideo",
	".ogv": "video/ogg",
	".mpeg": "video/mpeg",
	".mpg": "video/mpeg",
	".bmp": "image/bmp",
	".jxl": "image/jxl",
	".pdf": "application/pdf",
	".mp3": "audio/mpeg",
	".wav": "audio/wav",
	".ogg": "audio/ogg",
};

const MIME_EXTENSION_MAP: Readonly<Record<string, string>> = {
	"image/webp": ".webp",
	"image/png": ".png",
	"image/jpeg": ".jpg",
	"image/avif": ".avif",
	"image/tiff": ".tiff",
	"image/gif": ".gif",
	"image/svg+xml": ".svg",
	"video/mp4": ".mp4",
	"video/webm": ".webm",
	"video/quicktime": ".mov",
	"audio/mpeg": ".mp3",
	"audio/wav": ".wav",
	"audio/ogg": ".ogg",
	"application/pdf": ".pdf",
};

export const convertibleImageMimes: ReadonlySet<string> = new Set([
	"image/png",
	"image/jpeg",
	"image/avif",
	"image/tiff",
]);

export const passthroughImageMimes: ReadonlySet<string> = new Set([
	"image/gif",
	"image/webp",
	"image/svg+xml",
]);

export const supportedImageMimes: ReadonlySet<string> = new Set([
	...convertibleImageMimes,
	...passthroughImageMimes,
]);

export function normalizeMimeType(mimeType: unknown): string {
	if (typeof mimeType !== "string") return "";
	const base = mimeType.split(";")[0]?.trim().toLowerCase() ?? "";
	return MIME_ALIASES[base] ?? base;
}

export function resolveMediaMimeType(filename: string, mimeType: string): string {
	const normalized = normalizeMimeType(mimeType);
	if (normalized && normalized !== "application/octet-stream") {
		return normalized;
	}
	const ext = typeof filename === "string" ? extname(filename).toLowerCase() : "";
	return EXTENSION_MIME_MAP[ext] ?? "";
}

export function isSupportedImageMime(mimeType: string): boolean {
	return supportedImageMimes.has(normalizeMimeType(mimeType));
}

export function isConvertibleImageMime(mimeType: string): boolean {
	return convertibleImageMimes.has(normalizeMimeType(mimeType));
}

export function isSupportedVideoMime(mimeType: string): boolean {
	return normalizeMimeType(mimeType).startsWith("video/");
}

export function extensionForMime(mimeType: string, fallbackFilename = ""): string {
	const normalized = normalizeMimeType(mimeType);
	const mapped = MIME_EXTENSION_MAP[normalized];
	if (mapped) return mapped;
	const ext = extname(fallbackFilename).toLowerCase();
	return /^[a-z0-9.]{1,16}$/i.test(ext) ? ext : "";
}

export function replaceExtensionForMime(filename: string, mimeType: string): string {
	const targetExt = extensionForMime(mimeType, filename);
	if (!targetExt) return filename;
	const currentExt = extname(filename);
	if (!currentExt) return `${filename}${targetExt}`;
	return `${filename.slice(0, -currentExt.length)}${targetExt}`;
}
