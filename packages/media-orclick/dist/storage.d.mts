import { a as MediaManifest, f as SaveDerivativesOptions, i as ImageVariantName, n as FocalPoint, r as ImageDerivativeName } from "./types-DGOuDKo8.mjs";
import { Storage } from "emdash";

//#region src/storage/derivatives.d.ts
declare function readMediaManifest(storage: Pick<Storage, "download"> & Partial<Pick<Storage, "exists">>, id: string): Promise<MediaManifest | null>;
declare function saveImageDerivativesWithMain(storage: Pick<Storage, "upload" | "download" | "delete"> & Partial<Pick<Storage, "exists">>, id: string, original: Buffer | Uint8Array, mimeType: string, focal?: FocalPoint | null, extra?: SaveDerivativesOptions): Promise<{
  manifest: MediaManifest;
  main: Buffer;
  variants: Record<ImageVariantName, Buffer>;
}>;
/** Store the original once and publish a complete set of versioned derivatives. */
declare function saveImageDerivatives(storage: Pick<Storage, "upload" | "download" | "delete"> & Partial<Pick<Storage, "exists">>, id: string, original: Buffer | Uint8Array, mimeType: string, focal?: FocalPoint | null, extra?: SaveDerivativesOptions): Promise<MediaManifest>;
/** Regeneration always reads the saved original, not an already compressed variant. */
declare function regenerateImageDerivatives(storage: Pick<Storage, "upload" | "download" | "delete"> & Partial<Pick<Storage, "exists">>, id: string, focal?: FocalPoint | null): Promise<MediaManifest>;
/** Store the original video and transcoded MP4 through the same storage adapter. */
declare function saveVideoDerivativesWithMain(storage: Pick<Storage, "upload" | "download" | "delete"> & Partial<Pick<Storage, "exists">>, id: string, original: Buffer | Uint8Array, mimeType: string, options?: SaveDerivativesOptions): Promise<{
  manifest: MediaManifest;
  main: Buffer;
}>;
declare function readImageDerivative(storage: Pick<Storage, "download">, id: string, name: ImageDerivativeName): Promise<{
  contentType: string;
  body: ReadableStream<Uint8Array>;
  size: number;
  range?: {
    offset: number;
    length: number;
  };
  lastModified?: Date;
}>;
declare function deleteMediaDerivatives(storage: Pick<Storage, "download" | "delete"> & Partial<Pick<Storage, "exists" | "list">>, id: string): Promise<void>;
//#endregion
export { deleteMediaDerivatives, readImageDerivative, readMediaManifest, regenerateImageDerivatives, saveImageDerivatives, saveImageDerivativesWithMain, saveVideoDerivativesWithMain };