import { MediaItem, Storage } from "emdash";
import { EmDashHandlers } from "emdash/astro";

//#region packages/media-orclick/src/types.d.ts
interface FocalPoint {
  x: number;
  y: number;
}
type ImageVariantName = "xs" | "sm" | "lg" | "xl" | "og";
type ImageDerivativeName = "main" | ImageVariantName;
interface ProcessedImageResult {
  main: Buffer;
  mimeType: string;
  width: number;
  height: number;
  variants: Record<ImageVariantName, Buffer>;
}
interface ProcessVideoOptions {
  ffmpeg?: string;
}
interface ProcessedVideoResult {
  main: Buffer;
  mimeType: "video/mp4";
  width?: number;
  height?: number;
}
interface MediaManifest {
  kind: "image" | "video";
  version: string;
  originalMimeType: string;
  mimeType: string;
  width: number | null;
  height: number | null;
  focal?: FocalPoint;
  storageKey?: string;
}
interface SaveDerivativesOptions {
  storageKey?: string;
  ffmpeg?: string;
}
interface MediaPluginOptions {
  ffmpeg?: string;
}
interface MediaMiddlewareOptions {
  ffmpeg?: string;
}
interface MediaUserLike {
  id?: string;
  role?: number;
}
interface EmDashMediaRuntimeLike {
  db: EmDashHandlers["db"];
  storage: Storage | null;
  config?: {
    maxUploadSize?: number;
    imagePlaceholders?: boolean;
  };
  hooks?: {
    hasHooks?: (name: string) => boolean;
    runMediaBeforeUpload?: (file: {
      name: string;
      type: string;
      size: number;
    }) => Promise<{
      file: {
        name: string;
        type: string;
        size: number;
      };
    }>;
    runMediaAfterUpload?: (item: {
      id: string;
      filename: string;
      mimeType: string;
      size: number | null;
      url: string;
      createdAt: string;
    }, actor?: {
      id: string;
      role: number;
      source?: string;
    }) => Promise<unknown>;
  };
  handleMediaGet?: EmDashHandlers["handleMediaGet"];
  handleMediaUpdate?: (id: string, input: Record<string, unknown>) => Promise<{
    success: boolean;
    data?: {
      item: MediaItem;
    };
    error?: {
      code: string;
      message: string;
    };
  }>;
  handleMediaDelete?: EmDashHandlers["handleMediaDelete"];
  handleMediaUpload?: EmDashHandlers["handleMediaUpload"];
  handleMediaRegisterUpload?: EmDashHandlers["handleMediaRegisterUpload"];
  [key: symbol]: unknown;
}
//#endregion
export { MediaManifest as a, MediaUserLike as c, ProcessedVideoResult as d, SaveDerivativesOptions as f, ImageVariantName as i, ProcessVideoOptions as l, FocalPoint as n, MediaMiddlewareOptions as o, ImageDerivativeName as r, MediaPluginOptions as s, EmDashMediaRuntimeLike as t, ProcessedImageResult as u };