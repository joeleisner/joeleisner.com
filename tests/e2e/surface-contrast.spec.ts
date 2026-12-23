import { expect, type Page, test } from "@playwright/test";
import { DRAFTS } from "./helpers";
import { surfaceContrast } from "./lib/surface-contrast";

/** Text on glass and gel, which axe can't measure over gradients. */
const targets = [
	{
		page: `${DRAFTS}/`,
		selectors: [
			".window-title h2",
			"j-bar .mid",
			".menu-button",
			".links .gel",
			".site-footer li",
		],
	},
	{
		page: `${DRAFTS}/playground/`,
		selectors: [
			".window-title h2",
			"j-bar .mid",
			".menu-button",
			".site-footer li",
		],
	},
	{
		page: `${DRAFTS}/playground/gameboy-color/`,
		selectors: [
			".window-title h2",
			"j-bar .mid",
			".menu-button",
			".gel-info",
			".site-footer li",
		],
	},
	{
		page: `${DRAFTS}/blog/`,
		selectors: [
			".window-title h2",
			"j-bar .mid",
			".menu-button",
			".site-footer li",
		],
	},
	{
		page: `${DRAFTS}/blog/sample-starting-over/`,
		selectors: [".window-title h2", ".toc-button", ".menu-button"],
	},
	{
		page: "http://localhost:4322/404.html",
		selectors: [
			".window-title h2",
			"j-bar .mid",
			".ways .gel",
			".site-footer li",
		],
	},
];

async function prep(page: Page, url: string) {
	await page.goto(url);
	await page.evaluate(() =>
		document.querySelector("astro-dev-toolbar")?.remove(),
	);
	await page.evaluate(() =>
		Promise.all(
			document.getAnimations().map((a) =>
				// Loops and scroll-driven animations never finish.
				!(a.timeline instanceof DocumentTimeline) ||
				a.effect?.getComputedTiming().iterations === Infinity
					? null
					: a.finished,
			),
		),
	);
}

for (const scheme of ["light", "dark"] as const) {
	for (const transparency of ["full", "reduce"] as const) {
		test.describe(`${scheme} / transparency ${transparency}`, () => {
			test.use({ colorScheme: scheme, reducedMotion: "reduce" });

			for (const { page: url, selectors } of targets) {
				test(`text on glass and gel passes AA: ${new URL(url).pathname}`, async ({
					page,
				}) => {
					await prep(page, url);
					if (transparency === "reduce")
						await page.evaluate(
							() =>
								(document.documentElement.dataset.transparency =
									"reduce"),
						);
					const failures: string[] = [];
					for (const selector of selectors) {
						const { ratio, text } = await surfaceContrast(
							page.locator(selector).first(),
						);
						if (ratio < 4.5)
							failures.push(
								`${selector} (${text}) ${ratio.toFixed(2)}:1`,
							);
					}
					expect(failures).toEqual([]);
				});
			}
		});
	}
}

test("bar text stays readable with page content scrolled under the bar", async ({
	page,
}) => {
	await prep(page, `${DRAFTS}/blog/sample-starting-over/`);
	// Put the code block directly under the bar.
	await page.evaluate(() => {
		const pre = document.querySelector("pre")!;
		const bar = document.querySelector("j-bar")!.getBoundingClientRect();
		window.scrollBy(0, pre.getBoundingClientRect().top - bar.top);
	});
	const { ratio } = await surfaceContrast(page.locator("j-bar .mid").first());
	expect(ratio).toBeGreaterThanOrEqual(4.5);
});

for (const scheme of ["light", "dark"] as const) {
	for (const path of [
		"/",
		"/playground/",
		"/playground/gameboy-color/",
		"/blog/sample-starting-over/",
	]) {
		test(`bar label survives the worst backdrop (${scheme}): ${path}`, async ({
			page,
		}) => {
			await page.emulateMedia({ colorScheme: scheme });
			await prep(page, `${DRAFTS}${path}`);
			// Black under dark text, white under light text, just below the bar.
			await page.evaluate(
				(color) => {
					const slab = document.createElement("div");
					slab.style.cssText = `position: fixed; inset: 0; z-index: 9; background: ${color}`;
					document.querySelector("j-shell")!.append(slab);
				},
				scheme === "light" ? "#000" : "#fff",
			);
			const { ratio } = await surfaceContrast(
				page.locator("j-bar .mid").first(),
			);
			expect(ratio).toBeGreaterThanOrEqual(4.5);
		});
	}
}
