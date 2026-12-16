import type { PluginDescriptor } from "emdash";
import descriptor from "../../packages/seo-orclick/dist/index.mjs";

const rootDescriptor: PluginDescriptor = Object.freeze({
	...descriptor,
	entrypoint: "plugins-emdash/seo/sandbox",
});

export default rootDescriptor;
