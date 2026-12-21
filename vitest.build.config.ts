/// <reference types="vitest/config" />
import { defineConfig } from "vitest/config";

// Tests that read the production build in dist/. Run via `pnpm test:build`.
export default defineConfig({
	test: { include: ["tests/build/**/*.test.ts"] },
});
