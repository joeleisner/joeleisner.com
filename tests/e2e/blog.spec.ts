import { expect, test } from "@playwright/test";
import { mf2 } from "microformats-parser";
import { DRAFTS } from "./helpers";

const POST = "/blog/sample-starting-over/";

async function parse(
	request: import("@playwright/test").APIRequestContext,
	path: string,
) {
	const html = await (await request.get(`${DRAFTS}${path}`)).text();
	return mf2(html, { baseUrl: `https://joeleisner.com${path}` });
}

test("the index is an h-feed of h-entries", async ({ request }) => {
	const { items } = await parse(request, "/blog/");
	const feed = items.find((item) => item.type?.includes("h-feed"));
	expect(feed?.properties.name).toEqual(["Blog"]);
	const entry = feed?.children?.[0];
	expect(entry?.type).toEqual(["h-entry"]);
	expect(entry?.properties.name).toEqual(["Starting over, again"]);
	expect(entry?.properties.url).toEqual([`https://joeleisner.com${POST}`]);
	expect(entry?.properties.published).toEqual(["2026-12-21"]);
});

test("a post is an h-entry authored by the homepage h-card", async ({
	request,
}) => {
	const { items } = await parse(request, POST);
	const entry = items.find((item) => item.type?.includes("h-entry"));
	expect(entry?.properties.name).toEqual(["Starting over, again"]);
	expect(entry?.properties.url).toEqual([`https://joeleisner.com${POST}`]);
	expect(entry?.properties.published).toEqual(["2026-12-21"]);
	expect(entry?.properties.summary?.[0]).toMatch(/sample post/);
	const content = entry?.properties.content?.[0] as { html: string };
	expect(content.html).toContain("<h2");
	const author = entry?.properties.author?.[0] as {
		type: string[];
		properties: Record<string, unknown[]>;
	};
	expect(author.type).toEqual(["h-card"]);
	expect(author.properties.url).toEqual(["https://joeleisner.com/"]);
	expect(author.properties.name).toEqual(["Joel Eisner"]);
});

test("the index shows the article count in the bar", async ({ page }) => {
	await page.goto(`${DRAFTS}/blog/`);
	await expect(page.locator("j-bar .mid")).toHaveText("1 article");
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("the bar's Contents button opens the table of contents", async ({
		page,
	}) => {
		await page.goto(`${DRAFTS}${POST}`);
		const button = page.getByRole("button", { name: /Contents/ });
		await expect(button).toContainText(/\d+ min/);
		const toc = page.getByRole("navigation", { name: "Contents" });
		await expect(toc).toBeHidden();
		await button.click();
		await expect(toc.getByRole("link")).toHaveText([
			"Why start over",
			"What changed",
			"A smaller heading",
			"What’s next",
		]);
		await expect(
			toc.getByRole("link", { name: "What changed" }),
		).toHaveAttribute("href", "#what-changed");
	});
});

test("choosing a heading in Contents closes the pop-up", async ({ page }) => {
	await page.goto(`${DRAFTS}${POST}`);
	await page.getByRole("button", { name: /Contents/ }).click();
	const toc = page.getByRole("navigation", { name: "Contents" });
	await toc.getByRole("link", { name: "What’s next" }).click();
	await expect(toc).toBeHidden();
	await expect(page).toHaveURL(/#whats-next$/);
});

test("a long code line scrolls inside its block instead of widening the page", async ({
	page,
}) => {
	await page.goto(`${DRAFTS}${POST}`);
	const [scroll, client] = await page.evaluate(() => [
		document.documentElement.scrollWidth,
		document.documentElement.clientWidth,
	]);
	expect(scroll).toBeLessThanOrEqual(client);
});

test("microformat-only properties are hidden, not focusable or read twice", async ({
	page,
}) => {
	for (const path of ["/blog/", POST]) {
		await page.goto(`${DRAFTS}${path}`);
		const stray = page.locator(
			":is(.u-url, .p-author, .p-summary, .p-name).visually-hidden",
		);
		await expect(stray).toHaveCount(0);
	}
	await page.goto(`${DRAFTS}${POST}`);
	await expect(page.getByRole("link", { name: "Permalink" })).toHaveCount(0);
});

test("every Contents entry has the same size and padding", async ({ page }) => {
	await page.goto(`${DRAFTS}${POST}`);
	await page.getByRole("button", { name: /Contents/ }).click();
	const styles = await page.locator("#toc .well").evaluateAll((links) =>
		links.map((link) => {
			const { fontSize, padding } = getComputedStyle(link);
			return `${fontSize} / ${padding}`;
		}),
	);
	expect(styles.length).toBeGreaterThan(1);
	expect(new Set(styles).size).toBe(1);
});

test("the Articles window links to the RSS feed", async ({ page, request }) => {
	await page.goto(`${DRAFTS}/blog/`);
	const link = page.locator("#blog").getByRole("link", { name: "RSS feed" });
	await expect(link).toBeVisible();
	const href = await link.getAttribute("href");
	expect(href).toBe("/rss.xml");
	expect(await (await request.get(`${DRAFTS}${href}`)).text()).toContain(
		"<rss",
	);
});
