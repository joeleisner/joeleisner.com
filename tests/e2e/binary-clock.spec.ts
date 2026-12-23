import { expect, type Page, test } from "@playwright/test";

const URL = "/playground/binary-clock/";

/** Each visible column's digit, from its lit dots. */
const face = (page: Page) =>
	page.locator(".binary-clock").evaluate((clock) =>
		[...clock.querySelectorAll<HTMLElement>("[data-part] .column")]
			.filter((column) => column.offsetWidth > 0)
			.map((column) =>
				[...column.querySelectorAll<HTMLElement>("[data-on]")].reduce(
					(sum, dot) => sum + Number(dot.dataset.bit),
					0,
				),
			)
			.join(""),
	);

test.describe("in the US", () => {
	test.use({ locale: "en-US" });

	test("shows the real time, ticks, and switches format", async ({
		page,
	}) => {
		await page.clock.install({ time: new Date(2026, 11, 23, 13, 59, 57) });
		await page.clock.pauseAt(new Date(2026, 11, 23, 13, 59, 58));
		await page.goto(URL);
		const readout = page.locator(".readout");
		await expect(readout.getByText("1:59:58 PM")).toBeVisible();
		expect(await face(page)).toBe("015958");

		await page.clock.runFor(2000);
		await expect(readout.getByText("2:00:00 PM")).toBeVisible();
		expect(await face(page)).toBe("020000");

		await page.getByRole("radio", { name: "24-hour" }).check();
		await expect(readout.getByText("14:00:00")).toBeVisible();
		await expect(readout.getByText("2:00:00 PM")).toBeHidden();
		expect(await face(page)).toBe("140000");
	});

	test("remembers the format", async ({ page }) => {
		await page.goto(URL);
		await expect(
			page.getByRole("radio", { name: "12-hour" }),
		).toBeChecked();
		await page.getByRole("radio", { name: "24-hour" }).check();
		await page.reload();
		await expect(
			page.getByRole("radio", { name: "24-hour" }),
		).toBeChecked();
	});
});

test.describe("in Germany", () => {
	test.use({ locale: "de-DE" });

	test("starts in 24-hour time", async ({ page }) => {
		await page.goto(URL);
		await expect(
			page.getByRole("radio", { name: "24-hour" }),
		).toBeChecked();
	});
});

test("shows no time, not a wrong one, if its script fails", async ({
	page,
}) => {
	await page.route("**/*.js", (route) => route.abort());
	await page.addInitScript(() => {
		customElements.define = () => {};
	});
	await page.goto(URL);
	await expect(page.locator(".readout")).toHaveCSS("opacity", "0");
	await expect(page.locator(".dot[data-on] .gel").first()).toHaveCSS(
		"opacity",
		"0",
	);
});

test("its thumbnail shows the sample time", async ({ page }) => {
	await page.goto("/playground/");
	expect(await face(page)).toBe("100842");
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("is stopped, says so, and still switches format", async ({ page }) => {
		await page.goto(URL);
		// Text locators skip <noscript>, so find it by class.
		await expect(page.locator(".stopped")).toBeVisible();
		await expect(page.getByText("10:08:42 PM")).toBeVisible();
		await expect(page.locator(".readout")).toHaveCSS("opacity", "1");
		expect(await face(page)).toBe("100842");
		await page.getByRole("radio", { name: "12-hour" }).focus();
		await page.keyboard.press("ArrowRight");
		await expect(page.getByText("22:08:42")).toBeVisible();
		await expect(page.getByText("10:08:42 PM")).toBeHidden();
		expect(await face(page)).toBe("220842");
	});
});
