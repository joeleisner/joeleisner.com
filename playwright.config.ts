import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "tests/e2e",
	timeout: 15_000,
	use: { baseURL: "http://localhost:4322" },
	webServer: [
		{
			command:
				"pnpm build && pnpm astro preview --port 4322 --ignore-lock",
			url: "http://localhost:4322",
			reuseExistingServer: !process.env.CI,
			timeout: 180_000,
		},
		{
			// Dev server: renders the draft sample content the production build excludes.
			command: "pnpm astro dev --port 4324 --ignore-lock",
			env: { E2E_DEV: "1" },
			url: "http://localhost:4324",
			reuseExistingServer: !process.env.CI,
			timeout: 120_000,
		},
	],
	projects: [
		{ name: "desktop", use: { ...devices["Desktop Chrome"] } },
		{ name: "phone", use: { ...devices["Pixel 7"] } },
	],
});
