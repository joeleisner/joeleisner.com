// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";

// https://astro.build/config
export default defineConfig({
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
