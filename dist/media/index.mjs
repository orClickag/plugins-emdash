//#region packages/media-orclick/src/index.ts
const MEDIA_PLUGIN_ID = "media-processor";
const MEDIA_PLUGIN_VERSION = "1.0.0";
function mediaPlugin$1(options = {}) {
	return {
		id: MEDIA_PLUGIN_ID,
		displayName: "Media Processor",
		description: "Processes uploaded images (WebP conversion, EXIF rotation, responsive and OG variants, focal-point regeneration) and videos (H.264 MP4 transcoding) via the site storage adapter.",
		version: MEDIA_PLUGIN_VERSION,
		format: "native",
		entrypoint: "media-orclick/plugin",
		options,
		capabilities: [
			"media:read",
			"media:write",
			"media:bytes:read",
			"media:metadata:write"
		]
	};
}

//#endregion
//#region src/media/index.ts
function mediaPlugin(options = {}) {
	return {
		...mediaPlugin$1(options),
		entrypoint: "plugins-emdash/media/plugin"
	};
}

//#endregion
export { MEDIA_PLUGIN_ID, MEDIA_PLUGIN_VERSION, mediaPlugin as default, mediaPlugin };