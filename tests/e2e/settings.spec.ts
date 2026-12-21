import { expect, test } from "@playwright/test";

async function openSettings(page: import("@playwright/test").Page) {
	await page.getByRole("button", { name: "Menu" }).click();
	await page
		.locator("#site-menu")
		.getByRole("button", { name: /Settings/ })
		.click();
	return page.getByRole("dialog", { name: "Settings" });
}

test("Settings opens a dialog that takes and returns focus", async ({
	page,
}) => {
	await page.goto("/");
	const dialog = await openSettings(page);
	await expect(dialog).toBeVisible();
	await expect(dialog.locator(":focus")).toHaveCount(1);
	await dialog.getByRole("button", { name: "Close" }).click();
	await expect(dialog).toBeHidden();
	await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
});

test("Escape closes the dialog", async ({ page }) => {
	await page.goto("/");
	const dialog = await openSettings(page);
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
});

test("choosing Dark persists and applies before first paint", async ({
	page,
}) => {
	await page.goto("/");
	const dialog = await openSettings(page);
	await dialog.getByRole("radio", { name: "Dark" }).check();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

	await page.addInitScript(() => {
		document.addEventListener("readystatechange", () => {
			if (document.readyState === "interactive") {
				(window as unknown as { early: string | undefined }).early =
					document.documentElement.dataset.theme;
			}
		});
	});
	await page.reload();
	expect(
		await page.evaluate(
			() => (window as unknown as { early: string | undefined }).early,
		),
	).toBe("dark");
	await expect(
		(await openSettings(page)).getByRole("radio", { name: "Dark" }),
	).toBeChecked();
});

test("choosing System removes the override", async ({ page }) => {
	await page.goto("/");
	const dialog = await openSettings(page);
	await dialog.getByRole("radio", { name: "Light" }).check();
	await dialog
		.getByRole("group", { name: "Theme" })
		.getByRole("radio", { name: "System" })
		.check();
	await expect(page.locator("html")).not.toHaveAttribute("data-theme");
});

test("Reduce transparency makes the glass solid", async ({ page }) => {
	await page.goto("/");
	const dialog = await openSettings(page);
	await dialog
		.getByRole("group", { name: "Transparency" })
		.getByRole("radio", { name: "Reduce" })
		.check();
	const alpha = await page.evaluate(() =>
		getComputedStyle(document.documentElement)
			.getPropertyValue("--glass-alpha")
			.trim(),
	);
	expect(alpha).toBe("100%");
});

test("Reduce motion sets the motion scale to zero", async ({ page }) => {
	await page.goto("/");
	const dialog = await openSettings(page);
	await dialog
		.getByRole("group", { name: "Motion" })
		.getByRole("radio", { name: "Reduce" })
		.check();
	const motion = await page.evaluate(() =>
		getComputedStyle(document.documentElement)
			.getPropertyValue("--motion")
			.trim(),
	);
	expect(motion).toBe("0");
});
