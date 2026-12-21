import { expect, test } from "vitest";
import { page, SITE } from "./helpers";

test("the homepage publishes a representative h-card", () => {
	const { parsed } = page("/");
	const card = parsed.items.find((item) => item.type?.includes("h-card"));
	expect(card).toBeDefined();
	expect(card?.properties.name).toEqual(["Joel Eisner"]);
	expect(card?.properties.url).toContain(SITE);
	expect(card?.properties.uid).toEqual([SITE]);
	const photo = card?.properties.photo?.[0];
	const photoUrl =
		typeof photo === "string" ? photo : (photo as { value: string }).value;
	expect(photoUrl).toBe(`${SITE}avatar.webp`);
	expect(card?.properties.locality).toEqual(["Richmond"]);
	expect(card?.properties.region).toEqual(["VA"]);
});

test("RVA is an abbreviation with its expansion in the note", () => {
	const { html, parsed } = page("/");
	expect(html).toMatch(/<abbr title="Richmond, VA"[^>]*>RVA<\/abbr>/);
	const card = parsed.items.find((item) => item.type?.includes("h-card"));
	expect(card?.properties.note?.[0]).toMatch(
		/RVA\s+\(Richmond, VA\)\s+and the/,
	);
});

test("the WebP avatar exists in the build", async () => {
	const { existsSync } = await import("node:fs");
	expect(existsSync("dist/avatar.webp")).toBe(true);
});

test("every page carries the Backporch discovery links", () => {
	for (const path of ["/", "/playground/", "/blog/"]) {
		const { parsed } = page(path);
		expect(parsed.rels.webmention).toEqual([
			"https://backporch.joeleisner.com/webmention",
		]);
		expect(parsed.rels["indieauth-metadata"]).toEqual([
			"https://backporch.joeleisner.com/.well-known/oauth-authorization-server",
		]);
	}
});

test("cascade layer order is declared before any other CSS", () => {
	const { html } = page("/");
	const head = html.slice(0, html.indexOf("</head>"));
	const firstCss = head.search(/<style|<link rel="stylesheet"/);
	expect(head.slice(firstCss)).toMatch(
		/^<style>@layer reset, tokens, typography, utilities, layout, ui, content;<\/style>/,
	);
});
