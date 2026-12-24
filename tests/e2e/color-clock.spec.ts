import { expect, type Page, test } from "@playwright/test";

const URL = "/playground/color-clock/";

const clock = (page: Page) => page.locator(".color-clock");

test.describe("in the US", () => {
	test.use({ locale: "en-US" });

	test("shows the time as a color, ticks, and switches format", async ({
		page,
	}) => {
		await page.clock.install({ time: new Date(2026, 11, 23, 13, 59, 57) });
		await page.clock.pauseAt(new Date(2026, 11, 23, 13, 59, 58));
		await page.goto(URL);
		await expect(page.getByText("#015958")).toBeVisible();
		await expect(clock(page)).toHaveCSS(
			"background-color",
			"rgb(1, 89, 88)",
		);

		await page.clock.runFor(2000);
		await expect(page.getByText("#020000")).toBeVisible();
		await expect(clock(page)).toHaveCSS("background-color", "rgb(2, 0, 0)");

		await page.getByRole("radio", { name: "24-hour" }).check();
		await expect(page.getByText("#140000")).toBeVisible();
		await expect(page.getByText("#020000")).toBeHidden();
		await expect(clock(page)).toHaveCSS(
			"background-color",
			"rgb(20, 0, 0)",
		);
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

test("only colors its own window", async ({ page }) => {
	await page.goto("/playground/binary-clock/");
	const surfaces = () =>
		page.evaluate(() =>
			["body", ".project-window", "j-bar"].map((selector) => {
				const el = document.querySelector(selector);
				return el && getComputedStyle(el).background;
			}),
		);
	const before = await surfaces();
	await page.goto(URL);
	expect(await surfaces()).toEqual(before);
	await expect(page.locator(".project-window .pane")).toHaveCSS(
		"overflow",
		"hidden",
	);
});

test("shows no time, not a wrong one, if its script fails", async ({
	page,
}) => {
	await page.route("**/*.js", (route) => route.abort());
	await page.addInitScript(() => {
		customElements.define = () => {};
	});
	await page.goto(URL);
	await expect(page.locator(".hex")).toHaveCSS("opacity", "0");
	await expect(clock(page)).toHaveCSS("background-color", "rgb(0, 0, 0)");
});

test("its thumbnail shows the sample time", async ({ page }) => {
	await page.goto("/playground/");
	await expect(clock(page)).toHaveText("#103456");
	await expect(clock(page)).toHaveCSS("background-color", "rgb(16, 52, 86)");
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("is stopped, says so, and still switches format", async ({ page }) => {
		await page.goto(URL);
		// Text locators skip <noscript>, so find it by class.
		await expect(page.locator(".stopped")).toBeVisible();
		await expect(page.getByText("#103456")).toBeVisible();
		await page.getByRole("radio", { name: "12-hour" }).focus();
		await page.keyboard.press("ArrowRight");
		await expect(page.getByText("#223456")).toBeVisible();
		await expect(page.getByText("#103456")).toBeHidden();
		await expect(clock(page)).toHaveCSS(
			"background-color",
			"rgb(34, 52, 86)",
		);
	});
});
