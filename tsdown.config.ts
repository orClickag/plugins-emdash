import { defineConfig } from "tsdown";

export default defineConfig({
	entry: {
		"media/index": "src/media/index.ts",
		"media/plugin": "src/media/plugin.ts",
		"media/middleware": "src/media/middleware.ts",
		"seo/index": "src/seo/index.ts",
		"seo/native": "src/seo/native.ts",
		"seo/native-plugin": "src/seo/native-plugin.ts",
	},
	format: ["esm"],
	dts: true,
	clean: true,
	external: [
		"emdash",
		/^emdash\//,
		/^@emdash-cms\//,
		"astro",
		/^astro\//,
		"react",
		"react-dom",
		"sharp",
		"ffmpeg-static",
		"@videojs/html",
		"schema-dts",
		"zod",
	],
});
