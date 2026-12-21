import { expect, test } from "@playwright/test";
import { DRAFTS } from "./helpers";

test("the footer has the copyright, date and profile links", async ({
	page,
}) => {
	await page.goto("/");
	const footer = page.getByRole("contentinfo");
	await expect(footer).toContainText("© Joel Eisner");
	await expect(footer).toContainText(
		/Last updated [A-Z][a-z]{2} \d{1,2}, \d{4}/,
	);
	await expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute(
		"rel",
		"me",
	);
});

test("the footer sits at the bottom of a tall screen, clear of the phone bar", async ({
	page,
}) => {
	const width = page.viewportSize()?.width ?? 1280;
	await page.setViewportSize({ width, height: 1800 });
	await page.goto(DRAFTS);
	const footer = await page.locator(".site-footer").boundingBox();
	const bar = await page.locator("j-bar").boundingBox();
	if (!footer || !bar) throw new Error("missing chrome");
	const floor = bar.y > 900 ? bar.y : 1800;
	expect(footer.y + footer.height).toBeLessThanOrEqual(floor);
	expect(footer.y + footer.height).toBeGreaterThan(floor - 40);
});

test("taller content pushes the footer out of view", async ({ page }) => {
	const width = page.viewportSize()?.width ?? 1280;
	await page.setViewportSize({ width, height: 500 });
	await page.goto(DRAFTS);
	await expect(page.locator(".site-footer")).not.toBeInViewport();
});
