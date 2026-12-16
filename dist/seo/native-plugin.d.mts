import { ResolvedPlugin } from "emdash/astro";

//#region src/seo/native-plugin.d.ts
declare function createPlugin(): ResolvedPlugin;
//#endregion
export { createPlugin, createPlugin as default };