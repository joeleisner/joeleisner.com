import { expect, test } from "@playwright/test";
import external from "../../src/content/external.json" with { type: "json" };
import { DRAFTS } from "./helpers";

/** Every project on the dev server (drafts included), newest first. */
const projects = [
	...external,
	{ title: "Orbit", date: "2026-12-01" }, // src/playground/sample-orbit
].sort((a, b) => b.date.localeCompare(a.date));

test("the index lists every project newest first, with the count in the bar", async ({
	page,
}) => {
	await page.goto(`${DRAFTS}/playground/`);
	await expect(page.locator("j-bar .mid")).toHaveText(
		`${projects.length} projects`,
	);
	await expect(page.locator(".projects h3")).toHaveText(
		projects.map(({ title }) => title),
	);
});

test("external projects link straight out and say so", async ({ page }) => {
	await page.goto(`${DRAFTS}/playground/`);
	for (const { title, url } of external) {
		const link = page.locator(".project", {
			has: page.getByRole("heading", { name: title, exact: true }),
		});
		await expect(link).toHaveAttribute("href", url);
		await expect(link).toContainText("↗");
	}
	await expect(page.getByRole("link", { name: /Orbit/ })).toHaveAttribute(
		"href",
		"/playground/sample-orbit/",
	);
});

test("a project page uses its own colors and links back in the bar", async ({
	page,
}) => {
	await page.goto(`${DRAFTS}/playground/sample-orbit/`);
	const a1 = await page
		.locator("body")
		.evaluate((b) => getComputedStyle(b).getPropertyValue("--a1").trim());
	expect(a1).toBe("#f0822a");
	await expect(page.locator("j-bar .mid a")).toHaveAttribute(
		"href",
		"/playground/",
	);
	await expect(page.locator("j-bar .mid")).toContainText("Dec 2026");
});

test("the write-up dialog shows its glass frame around the pane", async ({
	page,
}) => {
	await page.goto(`${DRAFTS}/playground/sample-orbit/`);
	await page.getByRole("button", { name: "About Orbit" }).click();
	const padding = await page.locator(".about").evaluate((el) => {
		const cs = getComputedStyle(el);
		return [cs.paddingLeft, cs.paddingRight, cs.paddingBottom];
	});
	expect(padding).toEqual(["5px", "5px", "5px"]);
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("the ⓘ button opens the write-up, and Escape closes it", async ({
		page,
	}) => {
		await page.goto(`${DRAFTS}/playground/sample-orbit/`);
		const about = page.getByRole("dialog", { name: "About Orbit" });
		await expect(about).toBeHidden();
		await page.getByRole("button", { name: "About Orbit" }).click();
		await expect(about).toBeVisible();
		await expect(
			about.getByRole("heading", { name: "How it works" }),
		).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(about).toBeHidden();
	});

	test("there is no inline fallback copy of the write-up", async ({
		page,
	}) => {
		await page.goto(`${DRAFTS}/playground/sample-orbit/`);
		await expect(page.locator("details")).toHaveCount(0);
	});
});
