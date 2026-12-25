import { expect, type Page, test } from "@playwright/test";
import { DRAFTS } from "./helpers";

const LONG = `${DRAFTS}/blog/sample-starting-over/`;

/** Gaps from the bar to the screen edges, and its corner radii. */
const bar = (page: Page) =>
	page.locator("j-bar").evaluate((el) => {
		const box = el.getBoundingClientRect();
		const style = getComputedStyle(el);
		return {
			top: Math.round(box.top),
			bottom: Math.round(innerHeight - box.bottom),
			topRadius: style.borderTopLeftRadius,
			bottomRadius: style.borderBottomLeftRadius,
		};
	});

const scrollTo = (page: Page, y: number) =>
	page.evaluate((top) => window.scrollTo(0, top), y);

test("the bar is wider than the windows", async ({ page }) => {
	// Home's column is narrower by design; the playground uses the full width.
	await page.goto("/playground/");
	const box = (await page.locator("j-bar").boundingBox())!;
	const pane = (await page.locator("main").boundingBox())!;
	expect(pane.x - box.x).toBeCloseTo(8, 0);
	expect(box.x + box.width - (pane.x + pane.width)).toBeCloseTo(8, 0);
});

test("on wide screens the bar floats, then docks to the top once scrolled", async ({
	page,
}, info) => {
	test.skip(info.project.name !== "desktop", "desktop layout only");
	await page.goto(LONG);
	const floating = { top: 8, topRadius: "10px", bottomRadius: "10px" };
	const docked = { top: 0, topRadius: "0px", bottomRadius: "10px" };
	await expect.poll(() => bar(page)).toMatchObject(floating);
	await scrollTo(page, 200);
	await expect.poll(() => bar(page)).toMatchObject(docked);
	await scrollTo(page, 1e6);
	await expect.poll(() => bar(page)).toMatchObject(docked);
	await scrollTo(page, 0);
	await expect.poll(() => bar(page)).toMatchObject(floating);
});

test("on phones the bar is docked to the bottom, then floats at the end", async ({
	page,
}, info) => {
	test.skip(info.project.name !== "phone", "phone layout only");
	await page.goto(LONG);
	const floating = { bottom: 8, topRadius: "10px", bottomRadius: "10px" };
	const docked = { bottom: 0, topRadius: "10px", bottomRadius: "0px" };
	await expect.poll(() => bar(page)).toMatchObject(docked);
	await scrollTo(page, 200);
	await expect.poll(() => bar(page)).toMatchObject(docked);
	await scrollTo(page, 1e6);
	await expect.poll(() => bar(page)).toMatchObject(floating);
});

// The tests above use the dev server; minifying the CSS once broke this in production only.
test("the docked corners go square in the production build", async ({
	page,
}, info) => {
	await page.goto("/playground/");
	await scrollTo(page, 200);
	await expect
		.poll(() => bar(page))
		.toMatchObject(
			info.project.name === "phone"
				? { bottom: 0, topRadius: "10px", bottomRadius: "0px" }
				: { top: 0, topRadius: "0px", bottomRadius: "10px" },
		);
});

test("the bar floats on pages that don't scroll", async ({ page }) => {
	const width = page.viewportSize()!.width;
	await page.setViewportSize({ width, height: 1800 });
	await page.goto(DRAFTS);
	await expect
		.poll(() => bar(page))
		.toMatchObject({ topRadius: "10px", bottomRadius: "10px" });
});

test("the menu opens flush with a docked bar", async ({ page }, info) => {
	await page.goto(LONG);
	await scrollTo(page, 200);
	await page.getByRole("button", { name: "Menu" }).click();
	const menu = (await page.locator("#site-menu").boundingBox())!;
	const box = (await page.locator("j-bar").boundingBox())!;
	const gap =
		info.project.name === "phone"
			? box.y - (menu.y + menu.height)
			: menu.y - (box.y + box.height);
	expect(Math.abs(gap)).toBeLessThanOrEqual(1);
});

for (const motion of ["no-preference", "reduce"] as const) {
	test(`the corners ${motion === "reduce" ? "jump" : "ease"} between shapes (motion: ${motion})`, async ({
		page,
	}, info) => {
		await page.emulateMedia({ reducedMotion: motion });
		await page.goto(LONG);
		const phone = info.project.name === "phone";
		const radii = await page.evaluate(async (phone) => {
			const el = document.querySelector("j-bar")!;
			const frame = () => new Promise(requestAnimationFrame);
			for (let i = 0; i < 30; i++) await frame();
			window.scrollTo(0, phone ? 1e6 : 200);
			const seen: number[] = [];
			for (let i = 0; i < 30; i++) {
				await frame();
				const style = getComputedStyle(el);
				seen.push(
					Number.parseFloat(
						phone
							? style.borderBottomLeftRadius
							: style.borderTopLeftRadius,
					),
				);
			}
			return seen;
		}, phone);
		expect(radii.at(-1)).toBe(phone ? 10 : 0);
		const between = radii.filter((r) => r > 0 && r < 10);
		if (motion === "reduce") expect(between).toEqual([]);
		else expect(between.length).toBeGreaterThan(1);
	});
}
