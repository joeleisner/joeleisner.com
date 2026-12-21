import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { page } from "./helpers";

test("pages preload only upright font files, not italics", () => {
	const { html } = page("/");
	const italic = [
		...html.matchAll(/@font-face\{[^}]*font-style:italic[^}]*\}/g),
	].flatMap((m) =>
		[...m[0].matchAll(/url\("?([^")]+)"?\)/g)].map((u) => u[1]),
	);
	const preloads = [
		...html.matchAll(/<link rel="preload"[^>]*href="([^"]+)"/g),
	].map((m) => m[1]);
	expect(preloads.length).toBeGreaterThan(0);
	expect(preloads.filter((href) => italic.includes(href))).toEqual([]);
});

test("the layout respects left and right safe areas (viewport-fit=cover)", () => {
	const { html } = page("/");
	const css =
		html +
		[...html.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)]
			.map((m) => readFileSync(`dist${m[1]}`, "utf8"))
			.join("");
	expect(css).toContain("viewport-fit=cover");
	expect(css).toMatch(/safe-area-inset-left/);
	expect(css).toMatch(/safe-area-inset-right/);
});
