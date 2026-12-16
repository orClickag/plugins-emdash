import sharp from "sharp";
import { extname } from "node:path";

//#region src/processing/mime.ts
const MIME_ALIASES = {
	"image/jpg": "image/jpeg",
	"image/tif": "image/tiff"
};
const EXTENSION_MIME_MAP = {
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
	".ogg": "audio/ogg"
};
const MIME_EXTENSION_MAP = {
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
	"application/pdf": ".pdf"
};
const convertibleImageMimes = new Set([
	"image/png",
	"image/jpeg",
	"image/avif",
	"image/tiff"
]);
const passthroughImageMimes = new Set([
	"image/gif",
	"image/webp",
	"image/svg+xml"
]);
const supportedImageMimes = new Set([...convertibleImageMimes, ...passthroughImageMimes]);
function normalizeMimeType(mimeType) {
	if (typeof mimeType !== "string") return "";
	const base = mimeType.split(";")[0]?.trim().toLowerCase() ?? "";
	return MIME_ALIASES[base] ?? base;
}
function resolveMediaMimeType(filename, mimeType) {
	const normalized = normalizeMimeType(mimeType);
	if (normalized && normalized !== "application/octet-stream") return normalized;
	return EXTENSION_MIME_MAP[typeof filename === "string" ? extname(filename).toLowerCase() : ""] ?? "";
}
function isSupportedImageMime(mimeType) {
	return supportedImageMimes.has(normalizeMimeType(mimeType));
}
function isConvertibleImageMime(mimeType) {
	return convertibleImageMimes.has(normalizeMimeType(mimeType));
}
function isSupportedVideoMime(mimeType) {
	return normalizeMimeType(mimeType).startsWith("video/");
}
function extensionForMime(mimeType, fallbackFilename = "") {
	const mapped = MIME_EXTENSION_MAP[normalizeMimeType(mimeType)];
	if (mapped) return mapped;
	const ext = extname(fallbackFilename).toLowerCase();
	return /^[a-z0-9.]{1,16}$/i.test(ext) ? ext : "";
}
function replaceExtensionForMime(filename, mimeType) {
	const targetExt = extensionForMime(mimeType, filename);
	if (!targetExt) return filename;
	const currentExt = extname(filename);
	if (!currentExt) return `${filename}${targetExt}`;
	return `${filename.slice(0, -currentExt.length)}${targetExt}`;
}

//#endregion
//#region src/processing/image.ts
const imageWidths = {
	xs: 320,
	sm: 640,
	lg: 1280,
	xl: 1920
};
function normalizeFocal(focal) {
	const resolved = focal ?? {
		x: .5,
		y: .5
	};
	if (typeof resolved !== "object" || resolved === null || ![resolved.x, resolved.y].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)) throw new Error("Focal coordinates must be between 0 and 1");
	return {
		x: resolved.x,
		y: resolved.y
	};
}
/** Process the untouched original, so repeated focal changes do not compound loss. */
async function processImage(original, mimeType, focal = {
	x: .5,
	y: .5
}) {
	const normalizedMime = normalizeMimeType(mimeType);
	if (!supportedImageMimes.has(normalizedMime)) throw new Error(`Unsupported image type: ${mimeType}`);
	const resolvedFocal = normalizeFocal(focal);
	const { data: oriented, info } = await sharp(original, { animated: false }).rotate().clone().png().toBuffer({ resolveWithObject: true });
	const variants = {};
	for (const [name, width] of Object.entries(imageWidths)) variants[name] = await sharp(oriented).resize({
		width,
		withoutEnlargement: true
	}).webp({ quality: 82 }).toBuffer();
	const scale = Math.max(1200 / info.width, 630 / info.height);
	const width = Math.max(1200, Math.round(info.width * scale));
	const height = Math.max(630, Math.round(info.height * scale));
	const left = Math.max(0, Math.min(width - 1200, Math.round(resolvedFocal.x * width - 600)));
	const top = Math.max(0, Math.min(height - 630, Math.round(resolvedFocal.y * height - 315)));
	variants.og = await sharp(oriented).resize(width, height).extract({
		left,
		top,
		width: 1200,
		height: 630
	}).webp({ quality: 82 }).toBuffer();
	const convertible = convertibleImageMimes.has(normalizedMime);
	return {
		main: convertible ? await sharp(oriented).webp({ quality: 82 }).toBuffer() : Buffer.from(original),
		mimeType: convertible ? "image/webp" : normalizedMime,
		width: info.width,
		height: info.height,
		variants
	};
}

//#endregion
export { extensionForMime as a, isSupportedVideoMime as c, replaceExtensionForMime as d, resolveMediaMimeType as f, convertibleImageMimes as i, normalizeMimeType as l, normalizeFocal as n, isConvertibleImageMime as o, supportedImageMimes as p, processImage as r, isSupportedImageMime as s, imageWidths as t, passthroughImageMimes as u };