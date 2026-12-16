import { t as descriptor } from "./dist-JTLLzftw.mjs";

//#region src/native.ts
function seoOrclickNative() {
	return {
		...descriptor,
		format: "native",
		entrypoint: "seo-orclick/native-plugin",
		adminEntry: "seo-orclick/admin"
	};
}

//#endregion
export { seoOrclickNative as default, seoOrclickNative };