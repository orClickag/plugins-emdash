import type { PluginDescriptor } from "emdash";
import descriptor from "../dist/index.mjs";

export function seoOrclickNative(): PluginDescriptor {
  return {
    ...descriptor,
    format: "native",
    entrypoint: "seo-orclick/native-plugin",
    adminEntry: "seo-orclick/admin",
  };
}

export default seoOrclickNative;
