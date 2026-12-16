import { defineConfig } from "tsdown";

export default defineConfig({
	entry: {
		index: "src/index.ts",
		plugin: "src/plugin.ts",
		middleware: "src/middleware.ts",
		service: "src/runtime/service.ts",
		processor: "src/processing/index.ts",
		storage: "src/storage/index.ts",
	},
	format: ["esm"],
	dts: true,
	clean: true,
	external: [
		"emdash",
		/^emdash\//,
		"astro",
		/^astro\//,
		"sharp",
		"ffmpeg-static",
		"@videojs/html",
		"zod",
	],
});
