import { t as descriptor } from "../dist-dsTnlagN.mjs";

//#region src/seo/native.ts
function seoOrclickNative() {
	return {
		...descriptor,
		format: "native",
		entrypoint: "plugins-emdash/seo/native-plugin",
		adminEntry: "plugins-emdash/seo/admin"
	};
}

//#endregion
export { seoOrclickNative as default, seoOrclickNative };