import { defineConfig } from "tsdown";

export default defineConfig({
	entry: {
		native: "src/native.ts",
		"native-plugin": "src/native-plugin.ts",
		schema: "src/schema/index.ts",
	},
	format: ["esm"],
	dts: true,
	clean: false,
	external: [
		"emdash",
		/^emdash\//,
		/^@emdash-cms\//,
		"astro",
		/^astro\//,
		"react",
		"react-dom",
		"schema-dts",
		"zod",
	],
});
