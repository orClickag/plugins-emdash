import { s as MediaPluginOptions } from "../types-CnntxURz.mjs";
import { ResolvedPlugin } from "emdash/astro";

//#region packages/media-orclick/src/plugin.d.ts
declare const MEDIA_PLUGIN_ID: "media-processor";
declare const MEDIA_PLUGIN_VERSION = "1.0.0";
declare function createPlugin(options?: MediaPluginOptions): ResolvedPlugin;
//#endregion
export { MEDIA_PLUGIN_ID, MEDIA_PLUGIN_VERSION, createPlugin, createPlugin as default };