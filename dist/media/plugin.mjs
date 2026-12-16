import { d as supportedImageMimes, t as imageWidths } from "../image-BDsweHm5.mjs";
import { definePlugin } from "emdash";

//#region packages/media-orclick/src/plugin.ts
const MEDIA_PLUGIN_ID = "media-processor";
const MEDIA_PLUGIN_VERSION = "1.0.0";
function createPlugin(options = {}) {
	return definePlugin({
		id: MEDIA_PLUGIN_ID,
		displayName: "Media Processor",
		description: "Processes uploaded images (WebP conversion, EXIF rotation, responsive and OG variants, focal-point regeneration) and videos (H.264 MP4 transcoding) via the site storage adapter.",
		version: MEDIA_PLUGIN_VERSION,
		capabilities: [
			"media:read",
			"media:write",
			"media:bytes:read",
			"media:metadata:write"
		],
		hooks: { "plugin:activate": async (_event, ctx) => {
			ctx.log.info("Media Processor plugin activated", { ffmpeg: options.ffmpeg ?? "ffmpeg-static" });
		} },
		routes: {
			status: {
				methods: ["GET"],
				permission: "media:read",
				handler: async () => ({
					ok: true,
					plugin: MEDIA_PLUGIN_ID,
					version: MEDIA_PLUGIN_VERSION,
					imageWidths,
					supportedImageMimes: [...supportedImageMimes]
				})
			},
			variant: {
				public: true,
				methods: ["GET", "HEAD"],
				response: "raw",
				handler: async () => ({
					status: 503,
					body: {
						kind: "text",
						value: "Media variant middleware is not mounted"
					}
				})
			}
		}
	});
}

//#endregion
export { MEDIA_PLUGIN_ID, MEDIA_PLUGIN_VERSION, createPlugin, createPlugin as default };