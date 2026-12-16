import type { ResolvedPlugin } from "emdash/astro";
import { adaptSandboxEntry } from "emdash/internal/plugins/adapt-sandbox-entry";
import descriptor from "../dist/index.mjs";
import sandboxedPlugin from "./plugin.js";

export function createPlugin(): ResolvedPlugin {
  const resolved = adaptSandboxEntry(sandboxedPlugin, descriptor);
  return {
    ...resolved,
    admin: {
      ...resolved.admin,
      entry: "seo-orclick/admin",
    },
  };
}

export default createPlugin;
