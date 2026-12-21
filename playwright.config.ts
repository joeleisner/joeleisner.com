import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "tests/e2e",
	timeout: 15_000,
	use: { baseURL: "http://localhost:4322" },
	webServer: {
		command: "pnpm build && pnpm astro preview --port 4322 --ignore-lock",
		url: "http://localhost:4322",
		reuseExistingServer: !process.env.CI,
		timeout: 180_000,
	},
	projects: [
		{ name: "desktop", use: { ...devices["Desktop Chrome"] } },
		{ name: "phone", use: { ...devices["Pixel 7"] } },
	],
});
