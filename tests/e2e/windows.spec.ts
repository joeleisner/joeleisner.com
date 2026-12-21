import { expect, type Page, test } from "@playwright/test";
import { DRAFTS } from "./helpers";

/** Freeze every time-based animation at `ms`, then read the window's opacity. */
const opacityAt = (page: Page, selector: string, ms: number) =>
	page.locator(selector).evaluate((el, time) => {
		for (const animation of el.getAnimations()) {
			if (animation.timeline instanceof DocumentTimeline) {
				animation.pause();
				animation.currentTime = time;
			}
		}
		return Number(getComputedStyle(el).opacity);
	}, ms);

const END = 10_000;

test.describe("window alignment", () => {
	test("windows are centered in the space beside the bar on tall screens", async ({
		page,
	}) => {
		await page.setViewportSize({
			width: page.viewportSize()?.width ?? 1280,
			height: 1800,
		});
		await page.goto(DRAFTS);
		const { above, below } = await page
			.locator("main")
			.evaluate((main: HTMLElement) => {
				const box = main.getBoundingClientRect();
				const padding = Number.parseFloat(
					getComputedStyle(main).paddingBlockEnd,
				);
				const first = main.firstElementChild as HTMLElement;
				const last = main.lastElementChild as HTMLElement;
				// Layout offsets: unlike client rects, these ignore the entrance transform.
				const top = main.offsetTop;
				return {
					above: first.offsetTop - top,
					below:
						box.height -
						padding -
						(last.offsetTop - top + last.offsetHeight),
				};
			});
		expect(above).toBeGreaterThan(100);
		expect(Math.abs(above - below)).toBeLessThanOrEqual(2);
	});

	test("content taller than the screen starts at the top", async ({
		page,
	}) => {
		await page.setViewportSize({
			width: page.viewportSize()?.width ?? 1280,
			height: 360,
		});
		await page.goto(DRAFTS);
		const offset = await page
			.locator("main")
			.evaluate(
				(main: HTMLElement) =>
					(main.firstElementChild as HTMLElement).offsetTop -
					main.offsetTop,
			);
		expect(offset).toBe(0);
	});
});

test.describe("résumé entrance", () => {
	test("animates on load when it is already in view", async ({ page }) => {
		await page.setViewportSize({
			width: page.viewportSize()?.width ?? 1280,
			height: 1800,
		});
		await page.goto(DRAFTS);
		expect(await opacityAt(page, "#resume", 0)).toBe(0);
		expect(await opacityAt(page, "#resume", END)).toBe(1);
	});

	test("still follows the scroll when it starts below the fold", async ({
		page,
	}) => {
		await page.setViewportSize({
			width: page.viewportSize()?.width ?? 1280,
			height: 360,
		});
		await page.goto(DRAFTS);
		expect(await opacityAt(page, "#resume", END)).toBe(0);
		await page.evaluate(() =>
			window.scrollTo(0, document.documentElement.scrollHeight),
		);
		await expect.poll(() => opacityAt(page, "#resume", END)).toBe(1);
	});

	test("load entrance settles on the scroll position's value, without a jump", async ({
		page,
	}) => {
		await page.setViewportSize({
			width: page.viewportSize()?.width ?? 1280,
			height: 360,
		});
		await page.goto(DRAFTS);
		await page.locator("#resume").evaluate((el) => {
			const top = el.getBoundingClientRect().top + window.scrollY;
			window.scrollTo(0, top - window.innerHeight + 40);
		});
		// Let the view timeline pick up the new scroll position.
		await page.evaluate(
			() =>
				new Promise((done) =>
					requestAnimationFrame(() => requestAnimationFrame(done)),
				),
		);
		// One handle throughout: a finished animation drops out of getAnimations().
		const { justBefore, settled } = await page
			.locator("#resume")
			.evaluate((el) => {
				const load = el
					.getAnimations()
					.find((a) => a.timeline instanceof DocumentTimeline);
				if (!load) throw new Error("no load entrance");
				const end = Number(load.effect?.getComputedTiming().endTime);
				const read = (time: number) => {
					load.pause();
					load.currentTime = time;
					return Number(getComputedStyle(el).opacity);
				};
				return { justBefore: read(end - 1), settled: read(end + 1000) };
			});
		expect(settled).toBeGreaterThan(0);
		expect(settled).toBeLessThan(1);
		expect(justBefore).toBeCloseTo(settled, 1);
	});
});
