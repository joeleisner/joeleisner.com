import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { DRAFTS } from "./helpers";

const pages = [
	{ name: "home", url: `${DRAFTS}/` },
	{ name: "playground", url: `${DRAFTS}/playground/` },
	{ name: "project", url: `${DRAFTS}/playground/gameboy-color/` },
	{ name: "trophy", url: "/playground/creative-sprint-trophy/" },
	{ name: "binary clock", url: "/playground/binary-clock/" },
	{ name: "color clock", url: "/playground/color-clock/" },
	{ name: "plastic bag", url: "/playground/plastic-bag/" },
	{ name: "blog", url: `${DRAFTS}/blog/` },
	{ name: "post", url: `${DRAFTS}/blog/sample-starting-over/` },
	{ name: "404", url: "/404.html" },
];

async function settle(page: Page) {
	// Scroll through so scroll-driven entrances finish, then wait out other animations.
	await page.evaluate(async () => {
		window.scrollTo(0, document.body.scrollHeight);
		await new Promise((r) =>
			requestAnimationFrame(() => requestAnimationFrame(r)),
		);
		window.scrollTo(0, 0);
		await Promise.all(
			document.getAnimations().map((a) =>
				// Loops and scroll-driven animations never finish.
				!(a.timeline instanceof DocumentTimeline) ||
				a.effect?.getComputedTiming().iterations === Infinity
					? null
					: a.finished,
			),
		);
	});
}

async function audit(page: Page) {
	await settle(page);
	const { violations } = await new AxeBuilder({ page })
		.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
		.exclude("astro-dev-toolbar")
		.analyze();
	return violations.map(
		(v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
	);
}

for (const scheme of ["light", "dark"] as const) {
	test.describe(`${scheme === "light" ? "Cream" : "Cocoa"}`, () => {
		test.use({ colorScheme: scheme, reducedMotion: "reduce" });

		for (const { name, url } of pages) {
			test(`${name} has no WCAG 2.1 AA violations`, async ({ page }) => {
				await page.goto(url);
				expect(await audit(page)).toEqual([]);
			});
		}

		test("open menu has no violations", async ({ page }) => {
			await page.goto("/");
			await page.getByRole("button", { name: "Menu" }).click();
			expect(await audit(page)).toEqual([]);
		});

		test("open settings has no violations", async ({ page }) => {
			await page.goto("/");
			await page.getByRole("button", { name: "Menu" }).click();
			await page.getByRole("button", { name: "Settings" }).click();
			expect(await audit(page)).toEqual([]);
		});

		test("open project write-up has no violations", async ({ page }) => {
			await page.goto(`${DRAFTS}/playground/gameboy-color/`);
			await page.evaluate(() =>
				document.querySelector("astro-dev-toolbar")?.remove(),
			);
			await page
				.getByRole("button", { name: "About Gameboy Color" })
				.click();
			expect(await audit(page)).toEqual([]);
		});

		test("open Contents has no violations", async ({ page }) => {
			await page.goto(`${DRAFTS}/blog/sample-starting-over/`);
			await page.evaluate(() =>
				document.querySelector("astro-dev-toolbar")?.remove(),
			);
			await page.getByRole("button", { name: /Contents/ }).click();
			expect(await audit(page)).toEqual([]);
		});
	});
}
