import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { page, SITE } from "./helpers";

test("sitemap.xml lists exactly the built, indexable pages", () => {
	const sitemap = readFileSync("dist/sitemap.xml", "utf8");
	const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
	const built = (readdirSync("dist", { recursive: true }) as string[])
		.filter((file) => file.endsWith(".html") && file !== "404.html")
		.map((file) => new URL(file.replace(/index\.html$/, ""), SITE).href);
	expect(listed.sort()).toEqual(built.sort());
});

test("every page points to the sitemap", () => {
	for (const path of ["/", "/playground/", "/blog/"])
		expect(page(path).html).toContain(
			'<link rel="sitemap" href="/sitemap.xml"',
		);
});
