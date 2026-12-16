import type { PluginDescriptor } from "emdash";
import type { MediaPluginOptions } from "./types.ts";

export const MEDIA_PLUGIN_ID = "media-processor" as const;
export const MEDIA_PLUGIN_VERSION = "1.0.0";
export type * from "./types.ts";

export function mediaPlugin(options: MediaPluginOptions = {}): PluginDescriptor<MediaPluginOptions> {
	return {
		id: MEDIA_PLUGIN_ID,
		displayName: "Media Processor",
		description:
			"Processes uploaded images (WebP conversion, EXIF rotation, responsive and OG variants, focal-point regeneration) and videos (H.264 MP4 transcoding) via the site storage adapter.",
		version: MEDIA_PLUGIN_VERSION,
		format: "native",
		entrypoint: "media-orclick/plugin",
		options,
		capabilities: ["media:read", "media:write", "media:bytes:read", "media:metadata:write"],
	};
}

export default mediaPlugin;
