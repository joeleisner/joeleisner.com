import { expect, test } from "@playwright/test";

test.describe("menu without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("opens from the Menu button and closes with Escape", async ({
		page,
	}) => {
		await page.goto("/blog/");
		const menu = page.locator("#site-menu");
		await expect(menu).toBeHidden();
		await page.getByRole("button", { name: "Menu" }).click();
		await expect(menu).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(menu).toBeHidden();
	});

	test("marks the current section on both URL forms", async ({ page }) => {
		for (const path of ["/blog", "/blog/"]) {
			await page.goto(path);
			await page.getByRole("button", { name: "Menu" }).click();
			await expect(
				page.locator("#site-menu").getByRole("link", { name: /Blog/ }),
			).toHaveAttribute("aria-current", "page");
			await expect(
				page.locator("#site-menu").getByRole("link", { name: /Home/ }),
			).not.toHaveAttribute("aria-current");
		}
	});

	test("hides the Settings entry", async ({ page }) => {
		await page.goto("/");
		await page.getByRole("button", { name: "Menu" }).click();
		await expect(
			page
				.locator("#site-menu")
				.getByRole("button", { name: /Settings/ }),
		).toBeHidden();
	});
});

test("on phones the bar sits at the bottom and the menu matches its width", async ({
	page,
}, info) => {
	test.skip(info.project.name !== "phone", "phone layout only");
	await page.goto("/");
	const viewport = page.viewportSize()!;
	const bar = await page.locator("j-bar").boundingBox();
	expect(bar!.y + bar!.height).toBeGreaterThan(viewport.height - 40);
	await page.getByRole("button", { name: "Menu" }).click();
	const card = page.locator("#site-menu .menu-card");
	// Wait for the slide-up to settle above the bar.
	await expect
		.poll(async () => {
			const box = (await card.boundingBox())!;
			return box.y + box.height;
		})
		.toBeLessThanOrEqual(bar!.y);
	const box = (await card.boundingBox())!;
	expect(Math.abs(box.width - bar!.width)).toBeLessThanOrEqual(1);
});

test("on wide screens the bar sits at the top", async ({ page }, info) => {
	test.skip(info.project.name !== "desktop", "desktop layout only");
	await page.goto("/");
	const bar = await page.locator("j-bar").boundingBox();
	expect(bar!.y).toBeLessThan(20);
});
