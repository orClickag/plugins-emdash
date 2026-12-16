import { a as MediaManifest, c as MediaUserLike, d as ProcessedVideoResult, f as SaveDerivativesOptions, i as ImageVariantName, l as ProcessVideoOptions, n as FocalPoint, o as MediaMiddlewareOptions, r as ImageDerivativeName, s as MediaPluginOptions, t as EmDashMediaRuntimeLike, u as ProcessedImageResult } from "../types-CnntxURz.mjs";
import { PluginDescriptor } from "emdash";

//#region packages/media-orclick/src/index.d.ts
declare const MEDIA_PLUGIN_ID: "media-processor";
declare const MEDIA_PLUGIN_VERSION = "1.0.0";
//#endregion
//#region src/media/index.d.ts
declare function mediaPlugin(options?: MediaPluginOptions): PluginDescriptor<MediaPluginOptions>;
//#endregion
export { EmDashMediaRuntimeLike, FocalPoint, ImageDerivativeName, ImageVariantName, MEDIA_PLUGIN_ID, MEDIA_PLUGIN_VERSION, MediaManifest, MediaMiddlewareOptions, MediaPluginOptions, MediaUserLike, ProcessVideoOptions, ProcessedImageResult, ProcessedVideoResult, SaveDerivativesOptions, mediaPlugin as default, mediaPlugin };