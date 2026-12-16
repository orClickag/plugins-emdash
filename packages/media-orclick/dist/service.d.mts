import { a as MediaManifest, c as MediaUserLike, n as FocalPoint, t as EmDashMediaRuntimeLike } from "./types-DGOuDKo8.mjs";
import { Storage } from "emdash";

//#region src/runtime/service.d.ts
interface RouteCacheLike {
  enabled?: boolean;
  invalidate?: (opts: {
    tags: string[];
  }) => Promise<void>;
}
interface ProcessedUploadPayload {
  filename: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  storageKey: string;
  blurhash: string | null;
  dominantColor: string | null;
  manifest: MediaManifest | null;
}
declare function processAndSaveMediaForUpload({
  storage,
  id,
  original,
  filename,
  mimeType,
  focal,
  knownDimensions,
  thumbnail,
  placeholders,
  reuseStorageKey,
  cacheControl,
  ffmpeg
}: {
  storage: Storage;
  id: string;
  original: Buffer | Uint8Array;
  filename: string;
  mimeType: string;
  focal?: FocalPoint | null;
  knownDimensions?: {
    width: number;
    height: number;
  };
  thumbnail?: {
    bytes: Uint8Array;
    contentType: string;
  };
  placeholders?: boolean;
  reuseStorageKey?: string;
  cacheControl?: string;
  ffmpeg?: string;
}): Promise<ProcessedUploadPayload>;
declare function handleDirectUploadRequest({
  request,
  emdash,
  user,
  ffmpeg
}: {
  request: Request;
  emdash: EmDashMediaRuntimeLike | undefined;
  user: MediaUserLike | undefined;
  ffmpeg?: string;
}): Promise<Response>;
declare function handleUploadUrlRequest({
  request,
  emdash,
  user
}: {
  request: Request;
  emdash: EmDashMediaRuntimeLike | undefined;
  user: MediaUserLike | undefined;
}): Promise<Response>;
declare function handleConfirmUploadRequest({
  id,
  request,
  emdash,
  user,
  ffmpeg
}: {
  id: string;
  request: Request;
  emdash: EmDashMediaRuntimeLike | undefined;
  user: MediaUserLike | undefined;
  ffmpeg?: string;
}): Promise<Response>;
declare function handleReplaceMediaRequest({
  id,
  request,
  emdash,
  user,
  cache,
  ffmpeg
}: {
  id: string;
  request: Request;
  emdash: EmDashMediaRuntimeLike | undefined;
  user: MediaUserLike | undefined;
  cache?: RouteCacheLike;
  ffmpeg?: string;
}): Promise<Response>;
declare function handleVariantRequest({
  request,
  storage
}: {
  request: Request;
  storage: Storage | null | undefined;
}): Promise<Response>;
declare function wrapEmDashHandlers(emdash: EmDashMediaRuntimeLike, {
  cache,
  ffmpeg
}?: {
  cache?: RouteCacheLike;
  ffmpeg?: string;
}): EmDashMediaRuntimeLike;
//#endregion
export { ProcessedUploadPayload, handleConfirmUploadRequest, handleDirectUploadRequest, handleReplaceMediaRequest, handleUploadUrlRequest, handleVariantRequest, processAndSaveMediaForUpload, wrapEmDashHandlers };