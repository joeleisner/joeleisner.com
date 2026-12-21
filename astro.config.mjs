// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";

// https://astro.build/config
export default defineConfig({
	// Code blocks are dark in both themes (see the post mockup), so one theme does.
	// The test dev server hides the toolbar: on phones it covers the bottom bar.
	devToolbar: { enabled: !process.env.E2E_DEV },
	markdown: { shikiConfig: { theme: "vitesse-dark" } },
	site: "https://joeleisner.com",
	output: "static",
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Atkinson Hyperlegible Next",
			cssVariable: "--font-atkinson-hyperlegible",
			weights: [400, 800],
		},
		{
			provider: fontProviders.google(),
			name: "Instrument Serif",
			cssVariable: "--font-instrument-serif",
			fallbacks: ["serif"],
		},
	],
	integrations: [sitemap({ filter: (page) => !page.includes("/dev/") })],
});
