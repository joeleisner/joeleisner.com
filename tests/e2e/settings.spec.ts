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

/** Checks a radio and records where the group's gel thumb sits on each frame, as a share of its width. */
async function recordThumb(
	dialog: import("@playwright/test").Locator,
	group: string,
	option: string,
) {
	const segments = dialog
		.getByRole("group", { name: group })
		.locator(".segments");
	return segments.evaluate(async (el, option) => {
		const at = () => {
			const { transform, width } = getComputedStyle(el, "::before");
			return new DOMMatrix(transform).m41 / Number.parseFloat(width);
		};
		const seen = [at()];
		el.querySelector<HTMLInputElement>(`[value="${option}"]`)?.click();
		const start = performance.now();
		while (performance.now() - start < 500) {
			seen.push(at());
			await new Promise(requestAnimationFrame);
		}
		return seen;
	}, option);
}

const between = (seen: number[]) => seen.filter((x) => x > 0.05 && x < 1.95);

test("the gel thumb slides to the chosen option", async ({ page }) => {
	await page.goto("/");
	const seen = await recordThumb(await openSettings(page), "Theme", "dark");
	expect(seen[0]).toBe(0);
	expect(between(seen).length).toBeGreaterThan(1);
	expect(Math.max(...seen)).toBeLessThan(2.01);
	expect(seen.at(-1)).toBeCloseTo(2);
});

test("with reduced motion the gel thumb jumps", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/");
	const seen = await recordThumb(await openSettings(page), "Theme", "dark");
	expect(between(seen)).toEqual([]);
	expect(seen.at(-1)).toBeCloseTo(2);
});

test("the gel thumb is already in place when Settings opens", async ({
	page,
}) => {
	await page.addInitScript(() =>
		localStorage.setItem("je-settings", JSON.stringify({ theme: "dark" })),
	);
	await page.goto("/");
	await expect(page.locator("[data-settings-open]")).not.toHaveAttribute(
		"hidden",
	);
	await expect
		.poll(() =>
			page
				.locator(".segments")
				.first()
				.evaluate((el) => {
					const { transform, width } = getComputedStyle(
						el,
						"::before",
					);
					return (
						new DOMMatrix(transform).m41 / Number.parseFloat(width)
					);
				}),
		)
		.toBeCloseTo(2);
});
