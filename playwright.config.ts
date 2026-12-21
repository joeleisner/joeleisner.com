import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "tests/e2e",
	use: { baseURL: "http://localhost:4322" },
	webServer: {
		command: "pnpm build && pnpm preview --port 4322",
		url: "http://localhost:4322",
		reuseExistingServer: !process.env.CI,
		timeout: 180_000,
	},
	projects: [
		{ name: "desktop", use: { ...devices["Desktop Chrome"] } },
		{ name: "phone", use: { ...devices["Pixel 7"] } },
	],
});
