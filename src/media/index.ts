import type { PluginDescriptor } from "emdash";
import { mediaPlugin as createMediaDescriptor } from "../../packages/media-orclick/src/index.ts";
import type { MediaPluginOptions } from "../../packages/media-orclick/src/types.ts";

export {
	MEDIA_PLUGIN_ID,
	MEDIA_PLUGIN_VERSION,
} from "../../packages/media-orclick/src/index.ts";
export type * from "../../packages/media-orclick/src/types.ts";

export function mediaPlugin(options: MediaPluginOptions = {}): PluginDescriptor<MediaPluginOptions> {
	return {
		...createMediaDescriptor(options),
		entrypoint: "plugins-emdash/media/plugin",
	};
}

export default mediaPlugin;
