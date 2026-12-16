import { ResolvedPlugin } from "emdash/astro";

//#region src/native-plugin.d.ts
declare function createPlugin(): ResolvedPlugin;
//#endregion
export { createPlugin, createPlugin as default };