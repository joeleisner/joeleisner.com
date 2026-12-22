import { expect, test } from "@playwright/test";
import { DRAFTS } from "./helpers";

// The dev server includes drafts, so it covers posts and projects too.
test("the sitemap includes posts, with dates, and project pages", async ({
	request,
}) => {
	const response = await request.get(`${DRAFTS}/sitemap.xml`);
	expect(response.headers()["content-type"]).toContain("xml");
	const xml = await response.text();
	expect(xml).toContain(
		"<loc>https://joeleisner.com/blog/sample-starting-over/</loc><lastmod>2026-12-21</lastmod>",
	);
	expect(xml).toContain(
		"<loc>https://joeleisner.com/playground/gameboy-color/</loc>",
	);
	expect(xml).not.toMatch(/\/dev\/|404/);
});
