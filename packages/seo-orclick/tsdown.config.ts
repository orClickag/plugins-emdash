import { defineConfig } from "tsdown";

const shared = {
	format: "esm" as const,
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
};

export default defineConfig([
	{
		...shared,
		entry: {
			native: "src/native.ts",
			"native-plugin": "src/native-plugin.ts",
			schema: "src/schema/index.ts",
		},
	},
	{ ...shared, entry: { admin: "src/admin/react.tsx" } },
]);
