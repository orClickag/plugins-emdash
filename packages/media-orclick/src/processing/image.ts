import sharp from "sharp";
import type { FocalPoint, ImageVariantName, ProcessedImageResult } from "../types.ts";
import { convertibleImageMimes, normalizeMimeType, supportedImageMimes } from "./mime.ts";

export const imageWidths: Readonly<Record<Exclude<ImageVariantName, "og">, number>> = {
	xs: 320,
	sm: 640,
	lg: 1280,
	xl: 1920,
};

export function normalizeFocal(focal?: FocalPoint | null): FocalPoint {
	const resolved = focal ?? { x: 0.5, y: 0.5 };
	if (
		typeof resolved !== "object" ||
		resolved === null ||
		![resolved.x, resolved.y].every((value) => Number.isFinite(value) && value >= 0 && value <= 1)
	) {
		throw new Error("Focal coordinates must be between 0 and 1");
	}
	return { x: resolved.x, y: resolved.y };
}

/** Process the untouched original, so repeated focal changes do not compound loss. */
export async function processImage(
	original: Buffer | Uint8Array,
	mimeType: string,
	focal: FocalPoint | null = { x: 0.5, y: 0.5 },
): Promise<ProcessedImageResult> {
	const normalizedMime = normalizeMimeType(mimeType);
	if (!supportedImageMimes.has(normalizedMime)) {
		throw new Error(`Unsupported image type: ${mimeType}`);
	}
	const resolvedFocal = normalizeFocal(focal);
	const source = sharp(original, { animated: false }).rotate();
	const { data: oriented, info } = await source.clone().png().toBuffer({ resolveWithObject: true });

	const variants = {} as Record<ImageVariantName, Buffer>;
	for (const [name, width] of Object.entries(imageWidths) as Array<[Exclude<ImageVariantName, "og">, number]>) {
		variants[name] = await sharp(oriented)
			.resize({ width, withoutEnlargement: true })
			.webp({ quality: 82 })
			.toBuffer();
	}

	// Cover at the requested aspect ratio, then place the crop around the focal point.
	const scale = Math.max(1200 / info.width, 630 / info.height);
	const width = Math.max(1200, Math.round(info.width * scale));
	const height = Math.max(630, Math.round(info.height * scale));
	const left = Math.max(0, Math.min(width - 1200, Math.round(resolvedFocal.x * width - 600)));
	const top = Math.max(0, Math.min(height - 630, Math.round(resolvedFocal.y * height - 315)));
	variants.og = await sharp(oriented)
		.resize(width, height)
		.extract({ left, top, width: 1200, height: 630 })
		.webp({ quality: 82 })
		.toBuffer();

	const convertible = convertibleImageMimes.has(normalizedMime);
	const main = convertible
		? await sharp(oriented).webp({ quality: 82 }).toBuffer()
		: Buffer.from(original);

	return {
		main,
		mimeType: convertible ? "image/webp" : normalizedMime,
		width: info.width,
		height: info.height,
		variants,
	};
}
