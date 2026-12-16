import type { PluginDescriptor } from "emdash";
import descriptor from "../../packages/seo-orclick/dist/index.mjs";

export function seoOrclickNative(): PluginDescriptor {
	return {
		...descriptor,
		format: "native",
		entrypoint: "plugins-emdash/seo/native-plugin",
		adminEntry: "plugins-emdash/seo/admin",
	};
}

export default seoOrclickNative;
