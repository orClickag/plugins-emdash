import type { ResolvedPlugin } from "emdash/astro";
import { adaptSandboxEntry } from "emdash/internal/plugins/adapt-sandbox-entry";
import descriptor from "../../packages/seo-orclick/dist/index.mjs";
import sandboxedPlugin from "../../packages/seo-orclick/src/plugin.js";

export function createPlugin(): ResolvedPlugin {
	const resolved = adaptSandboxEntry(sandboxedPlugin, descriptor);
	return {
		...resolved,
		admin: {
			...resolved.admin,
			entry: "plugins-emdash/seo/admin",
		},
	};
}

export default createPlugin;
