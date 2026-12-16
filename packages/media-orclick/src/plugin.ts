import { definePlugin } from "emdash";
import type { ResolvedPlugin } from "emdash/astro";
import { imageWidths } from "./processing/image.ts";
import { supportedImageMimes } from "./processing/mime.ts";
import type { MediaPluginOptions } from "./types.ts";

export const MEDIA_PLUGIN_ID = "media-processor" as const;
export const MEDIA_PLUGIN_VERSION = "1.0.0";

export function createPlugin(options: MediaPluginOptions = {}): ResolvedPlugin {
	return definePlugin({
		id: MEDIA_PLUGIN_ID,
		displayName: "Media Processor",
		description:
			"Processes uploaded images (WebP conversion, EXIF rotation, responsive and OG variants, focal-point regeneration) and videos (H.264 MP4 transcoding) via the site storage adapter.",
		version: MEDIA_PLUGIN_VERSION,
		capabilities: ["media:read", "media:write", "media:bytes:read", "media:metadata:write"],
		hooks: {
			"plugin:activate": async (_event, ctx) => {
				ctx.log.info("Media Processor plugin activated", { ffmpeg: options.ffmpeg ?? "ffmpeg-static" });
			},
		},
		routes: {
			status: {
				methods: ["GET"],
				permission: "media:read",
				handler: async () => ({
					ok: true,
					plugin: MEDIA_PLUGIN_ID,
					version: MEDIA_PLUGIN_VERSION,
					imageWidths,
					supportedImageMimes: [...supportedImageMimes],
				}),
			},
			variant: {
				public: true,
				methods: ["GET", "HEAD"],
				response: "raw",
				handler: async () => ({
					status: 503,
					body: { kind: "text", value: "Media variant middleware is not mounted" },
				}),
			},
		},
	});
}

export default createPlugin;
