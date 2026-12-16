import type { MediaItem, Storage } from "emdash";
import type { EmDashHandlers } from "emdash/astro";

export interface FocalPoint {
	x: number;
	y: number;
}

export type ImageVariantName = "xs" | "sm" | "lg" | "xl" | "og";
export type ImageDerivativeName = "main" | ImageVariantName;

export interface ProcessedImageResult {
	main: Buffer;
	mimeType: string;
	width: number;
	height: number;
	variants: Record<ImageVariantName, Buffer>;
}

export interface ProcessVideoOptions {
	ffmpeg?: string;
}

export interface ProcessedVideoResult {
	main: Buffer;
	mimeType: "video/mp4";
	width?: number;
	height?: number;
}

export interface MediaManifest {
	kind: "image" | "video";
	version: string;
	originalMimeType: string;
	mimeType: string;
	width: number | null;
	height: number | null;
	focal?: FocalPoint;
	storageKey?: string;
}

export interface SaveDerivativesOptions {
	storageKey?: string;
	ffmpeg?: string;
}

export interface MediaPluginOptions {
	ffmpeg?: string;
}

export interface MediaMiddlewareOptions {
	ffmpeg?: string;
}

export interface MediaUserLike {
	id?: string;
	role?: number;
}

export interface EmDashMediaRuntimeLike {
	db: EmDashHandlers["db"];
	storage: Storage | null;
	config?: {
		maxUploadSize?: number;
		imagePlaceholders?: boolean;
	};
	hooks?: {
		hasHooks?: (name: string) => boolean;
		runMediaBeforeUpload?: (file: { name: string; type: string; size: number }) => Promise<{ file: { name: string; type: string; size: number } }>;
		runMediaAfterUpload?: (item: { id: string; filename: string; mimeType: string; size: number | null; url: string; createdAt: string }, actor?: { id: string; role: number; source?: string }) => Promise<unknown>;
	};
	handleMediaGet?: EmDashHandlers["handleMediaGet"];
	handleMediaUpdate?: (id: string, input: Record<string, unknown>) => Promise<{ success: boolean; data?: { item: MediaItem }; error?: { code: string; message: string } }>;
	handleMediaDelete?: EmDashHandlers["handleMediaDelete"];
	handleMediaUpload?: EmDashHandlers["handleMediaUpload"];
	handleMediaRegisterUpload?: EmDashHandlers["handleMediaRegisterUpload"];
	[key: symbol]: unknown;
}
