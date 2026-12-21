import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { page } from "./helpers";

test("draft projects never reach the production build", () => {
	expect(existsSync("dist/playground/sample-orbit")).toBe(false);
	const { html } = page("/playground/");
	expect(html).not.toContain("Orbit");
	expect(html).not.toContain("example.com/backporch");
});

test("the sitemap lists no draft pages", () => {
	const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
	expect(sitemap).not.toMatch(/sample-|\/dev\/|404/);
});

test("the 404 page is built in the site's style and points home", () => {
	const { html } = page("/404.html");
	expect(html).toContain('class="window glass');
	expect(html).toMatch(/<h1[^>]*>[^<]*not found/i);
	expect(html).toContain('href="/"');
	expect(html).toContain('<meta name="robots" content="noindex"');
});
