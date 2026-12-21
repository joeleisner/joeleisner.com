import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("the RSS feed exists and carries no drafts", () => {
	const rss = readFileSync("dist/rss.xml", "utf8");
	expect(rss).toContain("<rss");
	expect(rss).toContain("<link>https://joeleisner.com/</link>");
	expect(rss).not.toContain("sample-");
});
