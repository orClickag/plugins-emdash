import type { Storage } from "emdash";
import { imageWidths } from "../processing/image.ts";
import { normalizeMimeType } from "../processing/mime.ts";
import { readMediaManifest } from "../storage/derivatives.ts";
import type { ImageDerivativeName, MediaManifest } from "../types.ts";

export const MEDIA_BREAKPOINTS = {
	xs: 480,
	sm: 640,
	md: 768,
	lg: 1024,
	xl: 1280,
	"2xl": 1536,
	"3xl": 1920,
} as const;

export type MediaBreakpoint = keyof typeof MEDIA_BREAKPOINTS;

export const MEDIA_BREAKPOINT_ORDER: readonly MediaBreakpoint[] = [
	"3xl",
	"2xl",
	"xl",
	"lg",
	"md",
	"sm",
	"xs",
];

export type ResponsiveSizes = Partial<Record<"base" | MediaBreakpoint, string>>;

export interface MediaValueLike {
	id: string;
	src?: string;
	previewUrl?: string;
	provider?: string;
	filename?: string;
	mimeType?: string;
	width?: number;
	height?: number;
	focalX?: number;
	focalY?: number;
	blurhash?: string;
	dominantColor?: string;
	alt?: string;
	caption?: string;
	meta?: Record<string, unknown>;
	darkVariant?: MediaValueLike | null;
}

export interface PortableTextMediaNode {
	_type?: "image" | "video" | string;
	_key?: string;
	asset?: {
		_ref?: string;
		url?: string;
		provider?: string;
		meta?: Record<string, unknown>;
	} | null;
	alt?: string;
	caption?: string;
	title?: string;
	width?: number;
	height?: number;
	displayWidth?: number;
	displayHeight?: number;
	blurhash?: string;
	dominantColor?: string;
	darkVariant?: MediaValueLike | null;
}

export type MediaInput = MediaValueLike | string;

export interface NormalizedMedia {
	id: string;
	src: string;
	provider: string;
	mimeType: string;
	width?: number;
	height?: number;
	focalX?: number;
	focalY?: number;
	dominantColor?: string;
	alt: string;
	caption?: string;
	storageKey?: string;
	darkVariant?: NormalizedMedia | null;
}

const SAFE_MEDIA_ID_RE = /^[A-Za-z0-9_-]{1,128}$/;
const SAFE_STORAGE_KEY_RE = /^[A-Za-z0-9._-]+$/;
const INTERNAL_MEDIA_PREFIX = "/_emdash/api/media/file/";
const VARIANT_ENDPOINT_PREFIX = "/_emdash/api/plugins/media-processor/variant";
const NON_DERIVATIVE_IMAGE_MIMES = new Set(["image/svg+xml", "image/gif"]);

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNC_COLOR_RE = /^(?:rgb|rgba|hsl|hsla|oklch|oklab)(s*[0-9.%s,/deg+-]+s*)$/i;
const KEYWORD_COLOR_RE = /^[a-z]{3,24}$/i;

interface ManifestCacheEntry {
	manifest: MediaManifest | null;
	expiresAt: number;
}

const MANIFEST_CACHE_MAX = 500;
const MANIFEST_HIT_TTL_MS = 60_000;
const MANIFEST_MISS_TTL_MS = 15_000;
const manifestCache = new WeakMap<object, Map<string, ManifestCacheEntry>>();

function positiveInt(value: unknown): number | undefined {
	return typeof value === "number" && Number.isFinite(value) && value > 0
		? Math.round(value)
		: undefined;
}

function unitFloat(value: unknown): number | undefined {
	return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1
		? value
		: undefined;
}

export function sanitizeMediaUrl(value: string | undefined | null): string {
	if (!value || typeof value !== "string") return "";
	const trimmed = value.trim();
	if (!trimmed) return "";
	return trimmed.replaceAll("<", "%3C").replaceAll(">", "%3E");
}

export function sanitizeCssColor(value: unknown): string | undefined {
	if (typeof value !== "string") return undefined;
	const trimmed = value.trim();
	if (!trimmed) return undefined;
	if (HEX_COLOR_RE.test(trimmed) || FUNC_COLOR_RE.test(trimmed) || KEYWORD_COLOR_RE.test(trimmed)) {
		return trimmed;
	}
	return undefined;
}

export function isValidMediaId(id: string | undefined | null): id is string {
	return typeof id === "string" && SAFE_MEDIA_ID_RE.test(id);
}

export function buildVariantUrl(
	id: string,
	name: ImageDerivativeName,
	options?: {
		version?: string;
		getPublicMediaUrl?: ((storageKey: string) => string) | undefined;
	},
): string {
	if (options?.version && options?.getPublicMediaUrl) {
		const key =
			name === "main"
				? `_media-processed/${id}/versions/${options.version}/main`
				: `_media-processed/${id}/versions/${options.version}/${name}.webp`;
		const publicUrl = sanitizeMediaUrl(options.getPublicMediaUrl(key));
		if (publicUrl && !publicUrl.startsWith(INTERNAL_MEDIA_PREFIX)) {
			return publicUrl;
		}
	}
	return `${VARIANT_ENDPOINT_PREFIX}?id=${encodeURIComponent(id)}&name=${encodeURIComponent(name)}`;
}

export function normalizeMediaInput(
	input: MediaInput | PortableTextMediaNode | null | undefined,
	fallbackSrc?: string | null,
): NormalizedMedia | null {
	if (!input) {
		if (typeof fallbackSrc === "string" && fallbackSrc.trim()) {
			return {
				id: "",
				src: sanitizeMediaUrl(fallbackSrc),
				provider: "local",
				mimeType: "",
				alt: "",
			};
		}
		return null;
	}

	if (typeof input === "string") {
		const src = sanitizeMediaUrl(input);
		if (!src) return null;
		return {
			id: "",
			src,
			provider: "local",
			mimeType: "",
			alt: "",
		};
	}

	if ("asset" in input && input.asset && typeof input.asset === "object") {
		const asset = input.asset;
		const id = typeof asset._ref === "string" ? asset._ref : "";
		const src = sanitizeMediaUrl(asset.url ?? fallbackSrc);
		if (!id && !src) return null;
		const storageKey =
			typeof asset.meta?.storageKey === "string" ? asset.meta.storageKey : undefined;
		return {
			id,
			src,
			provider: typeof asset.provider === "string" && asset.provider ? asset.provider : "local",
			mimeType: "",
			width: positiveInt(input.displayWidth) ?? positiveInt(input.width),
			height: positiveInt(input.displayHeight) ?? positiveInt(input.height),
			dominantColor:
				sanitizeCssColor(input.dominantColor) ?? sanitizeCssColor(asset.meta?.dominantColor),
			alt: typeof input.alt === "string" ? input.alt : "",
			caption: typeof input.caption === "string" ? input.caption : undefined,
			storageKey,
			darkVariant: input.darkVariant ? normalizeMediaInput(input.darkVariant) : null,
		};
	}

	const value = input as MediaValueLike;
	const id = typeof value.id === "string" ? value.id : "";
	const src = sanitizeMediaUrl(value.src ?? value.previewUrl ?? fallbackSrc);
	const storageKey =
		typeof value.meta?.storageKey === "string" ? value.meta.storageKey : undefined;
	if (!id && !src && !storageKey) return null;

	return {
		id,
		src,
		provider: typeof value.provider === "string" && value.provider ? value.provider : "local",
		mimeType: normalizeMimeType(value.mimeType),
		width: positiveInt(value.width),
		height: positiveInt(value.height),
		focalX: unitFloat(value.focalX),
		focalY: unitFloat(value.focalY),
		dominantColor:
			sanitizeCssColor(value.dominantColor) ?? sanitizeCssColor(value.meta?.dominantColor),
		alt: typeof value.alt === "string" ? value.alt : "",
		caption: typeof value.caption === "string" ? value.caption : undefined,
		storageKey,
		darkVariant: value.darkVariant ? normalizeMediaInput(value.darkVariant) : null,
	};
}

export function buildDirectMediaUrl(
	media: Pick<NormalizedMedia, "id" | "src" | "storageKey">,
	getPublicMediaUrl?: ((storageKey: string) => string) | undefined,
	manifestStorageKey?: string,
): string {
	const storageKey = media.storageKey ?? manifestStorageKey;
	if (storageKey) {
		if (getPublicMediaUrl) {
			return sanitizeMediaUrl(getPublicMediaUrl(storageKey));
		}
		return `${INTERNAL_MEDIA_PREFIX}${encodeURIComponent(storageKey)}`;
	}
	if (media.src) {
		if (getPublicMediaUrl && media.src.startsWith(INTERNAL_MEDIA_PREFIX)) {
			const key = media.src.slice(INTERNAL_MEDIA_PREFIX.length);
			if (SAFE_STORAGE_KEY_RE.test(key)) {
				return sanitizeMediaUrl(getPublicMediaUrl(key));
			}
		}
		return sanitizeMediaUrl(media.src);
	}
	if (isValidMediaId(media.id)) {
		return `${INTERNAL_MEDIA_PREFIX}${encodeURIComponent(media.id)}`;
	}
	return "";
}

export async function getCachedMediaManifest(
	storage: (Pick<Storage, "download"> & Partial<Pick<Storage, "exists">>) | null | undefined,
	id: string,
): Promise<MediaManifest | null> {
	if (!storage || !isValidMediaId(id)) return null;
	let storeMap = manifestCache.get(storage);
	if (!storeMap) {
		storeMap = new Map();
		manifestCache.set(storage, storeMap);
	}
	const now = Date.now();
	const cached = storeMap.get(id);
	if (cached && cached.expiresAt > now) {
		return cached.manifest;
	}
	try {
		const manifest = await readMediaManifest(storage, id);
		if (storeMap.size >= MANIFEST_CACHE_MAX) {
			const oldestKey = storeMap.keys().next().value;
			if (oldestKey !== undefined) storeMap.delete(oldestKey);
		}
		storeMap.set(id, {
			manifest,
			expiresAt: now + (manifest ? MANIFEST_HIT_TTL_MS : MANIFEST_MISS_TTL_MS),
		});
		return manifest;
	} catch {
		return null;
	}
}

export function resolveSizesAttribute(
	sizes: string | ResponsiveSizes | undefined,
	width?: number,
	naturalWidth?: number,
): string {
	if (typeof sizes === "string") {
		const trimmed = sizes.trim();
		if (trimmed) return trimmed;
	}
	if (sizes && typeof sizes === "object") {
		const rules: string[] = [];
		for (const bp of MEDIA_BREAKPOINT_ORDER) {
			const value = sizes[bp]?.trim();
			if (value) {
				rules.push(`(min-width: ${MEDIA_BREAKPOINTS[bp]}px) ${value}`);
			}
		}
		rules.push(sizes.base?.trim() || "100vw");
		return rules.join(", ");
	}
	const targetWidth = positiveInt(width);
	if (targetWidth) {
		return `(max-width: ${targetWidth}px) 100vw, ${targetWidth}px`;
	}
	const maxWidth =
		naturalWidth && naturalWidth < MEDIA_BREAKPOINTS["3xl"]
			? naturalWidth
			: MEDIA_BREAKPOINTS["3xl"];
	return `(min-width: ${maxWidth}px) ${maxWidth}px, 100vw`;
}

export interface ResolvedImageCandidates {
	src: string;
	srcset?: string;
	width?: number;
	height?: number;
	objectPosition?: string;
}

export function resolveFocalObjectPosition(
	media: Pick<NormalizedMedia, "focalX" | "focalY">,
	manifest?: MediaManifest | null,
): string | undefined {
	const x = media.focalX ?? unitFloat(manifest?.focal?.x);
	const y = media.focalY ?? unitFloat(manifest?.focal?.y);
	if (x === undefined || y === undefined) return undefined;
	if (x === 0.5 && y === 0.5) return undefined;
	const pct = (n: number) => `${Math.round(n * 10000) / 100}%`;
	return `${pct(x)} ${pct(y)}`;
}

export function buildImageCandidates({
	media,
	manifest,
	variant,
	width,
	height,
	getPublicMediaUrl,
}: {
	media: NormalizedMedia;
	manifest?: MediaManifest | null;
	variant?: ImageDerivativeName;
	width?: number;
	height?: number;
	getPublicMediaUrl?: ((storageKey: string) => string) | undefined;
}): ResolvedImageCandidates {
	const naturalWidth = positiveInt(manifest?.width) ?? media.width;
	const naturalHeight = positiveInt(manifest?.height) ?? media.height;
	const explicitWidth = positiveInt(width);
	const explicitHeight = positiveInt(height);
	const aspectRatio =
		naturalWidth && naturalHeight ? naturalWidth / naturalHeight : undefined;

	let renderWidth: number | undefined;
	let renderHeight: number | undefined;
	if (variant === "og") {
		renderWidth = explicitWidth ?? (explicitHeight ? Math.round((explicitHeight * 1200) / 630) : 1200);
		renderHeight = explicitHeight ?? (explicitWidth ? Math.round((explicitWidth * 630) / 1200) : 630);
	} else if (explicitWidth && explicitHeight) {
		renderWidth = explicitWidth;
		renderHeight = explicitHeight;
	} else if (explicitWidth && aspectRatio) {
		renderWidth = explicitWidth;
		renderHeight = Math.round(explicitWidth / aspectRatio);
	} else if (explicitHeight && aspectRatio) {
		renderWidth = Math.round(explicitHeight * aspectRatio);
		renderHeight = explicitHeight;
	} else {
		renderWidth = explicitWidth ?? naturalWidth;
		renderHeight = explicitHeight ?? naturalHeight;
	}
	const objectPosition = resolveFocalObjectPosition(media, manifest);

	const mainSrc = buildDirectMediaUrl(media, getPublicMediaUrl, manifest?.storageKey);
	const hasImageManifest = manifest?.kind === "image" && isValidMediaId(media.id);
	const effectiveMime = normalizeMimeType(manifest?.mimeType || media.mimeType);
	const isNonDerivativeImage = NON_DERIVATIVE_IMAGE_MIMES.has(effectiveMime);
	const variantOpts = { version: manifest?.version, getPublicMediaUrl };

	if (variant && isValidMediaId(media.id) && (hasImageManifest || !mainSrc)) {
		const variantWidth =
			variant === "og"
				? 1200
				: variant === "main"
					? renderWidth
					: Math.min(imageWidths[variant], naturalWidth ?? imageWidths[variant]);
		return {
			src: buildVariantUrl(media.id, variant, variantOpts),
			width: positiveInt(width) ?? variantWidth,
			height: renderHeight,
			objectPosition,
		};
	}

	if (hasImageManifest && !isNonDerivativeImage) {
		const orderedVariants = (Object.entries(imageWidths) as Array<[keyof typeof imageWidths, number]>)
			.sort((a, b) => a[1] - b[1]);

		const candidates: string[] = [];
		if (naturalWidth) {
			for (const [name, candidateWidth] of orderedVariants) {
				if (candidateWidth < naturalWidth) {
					candidates.push(`${buildVariantUrl(media.id, name, variantOpts)} ${candidateWidth}w`);
				}
			}
			const fullSrc = mainSrc || buildVariantUrl(media.id, "main", variantOpts);
			if (candidates.length > 0) {
				candidates.push(`${fullSrc} ${naturalWidth}w`);
			}
			return {
				src: fullSrc,
				srcset: candidates.length > 0 ? candidates.join(", ") : undefined,
				width: renderWidth,
				height: renderHeight,
				objectPosition,
			};
		}

		for (const [name, candidateWidth] of orderedVariants) {
			candidates.push(`${buildVariantUrl(media.id, name, variantOpts)} ${candidateWidth}w`);
		}
		const fallbackSrc = mainSrc || buildVariantUrl(media.id, "lg", variantOpts);
		return {
			src: fallbackSrc,
			srcset: candidates.join(", "),
			width: renderWidth,
			height: renderHeight,
			objectPosition,
		};
	}

	return {
		src: mainSrc,
		width: renderWidth,
		height: renderHeight,
		objectPosition,
	};
}
