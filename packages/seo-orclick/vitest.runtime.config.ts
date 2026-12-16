import { defineConfig } from "vitest/config";
import { emdashPluginTest } from "@emdash-cms/plugin-test/config";

export default defineConfig({ plugins: [emdashPluginTest()] });
