import { d as ProcessedVideoResult, i as ImageVariantName, l as ProcessVideoOptions, n as FocalPoint, u as ProcessedImageResult } from "./types-DGOuDKo8.mjs";

//#region src/processing/mime.d.ts
declare const convertibleImageMimes: ReadonlySet<string>;
declare const passthroughImageMimes: ReadonlySet<string>;
declare const supportedImageMimes: ReadonlySet<string>;
declare function normalizeMimeType(mimeType: unknown): string;
declare function resolveMediaMimeType(filename: string, mimeType: string): string;
declare function isSupportedImageMime(mimeType: string): boolean;
declare function isConvertibleImageMime(mimeType: string): boolean;
declare function isSupportedVideoMime(mimeType: string): boolean;
declare function extensionForMime(mimeType: string, fallbackFilename?: string): string;
declare function replaceExtensionForMime(filename: string, mimeType: string): string;
//#endregion
//#region src/processing/image.d.ts
declare const imageWidths: Readonly<Record<Exclude<ImageVariantName, "og">, number>>;
declare function normalizeFocal(focal?: FocalPoint | null): FocalPoint;
/** Process the untouched original, so repeated focal changes do not compound loss. */
declare function processImage(original: Buffer | Uint8Array, mimeType: string, focal?: FocalPoint | null): Promise<ProcessedImageResult>;
//#endregion
//#region src/processing/video.d.ts
/** Parse video pixel dimensions from MP4 stsd (avc1/hvc1/mp4v), falling back to tkhd. */
declare function parseMp4Dimensions(bytes: Buffer | Uint8Array): {
  width: number;
  height: number;
} | null;
declare function resolveFfmpegPath(explicitPath?: string): string;
/** Recode to a single MP4. Input and output files live in a private temporary directory. */
declare function processVideo(original: Buffer | Uint8Array, options?: ProcessVideoOptions): Promise<Buffer>;
declare function processVideoWithMetadata(original: Buffer | Uint8Array, options?: ProcessVideoOptions): Promise<ProcessedVideoResult>;
//#endregion
export { convertibleImageMimes, extensionForMime, imageWidths, isConvertibleImageMime, isSupportedImageMime, isSupportedVideoMime, normalizeFocal, normalizeMimeType, parseMp4Dimensions, passthroughImageMimes, processImage, processVideo, processVideoWithMetadata, replaceExtensionForMime, resolveFfmpegPath, resolveMediaMimeType, supportedImageMimes };