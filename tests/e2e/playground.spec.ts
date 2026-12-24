import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import external from "../../src/content/external.json" with { type: "json" };
import { DRAFTS } from "./helpers";

/** The projects that live here. */
const pieces = readdirSync("src/playground").map((slug) => {
	const readme = readFileSync(`src/playground/${slug}/readme.md`, "utf8");
	const field = (name: string) =>
		readme
			.match(new RegExp(`^${name}: (.*)$`, "m"))?.[1]
			.replace(/^"|"$/g, "") ?? "";
	return { slug, title: field("title"), date: field("date") };
});

/** Every project on the dev server (drafts included), newest first. */
const projects = [...external, ...pieces].sort((a, b) =>
	b.date.localeCompare(a.date),
);

test("the index lists every project newest first, with the count in the bar", async ({
	page,
}) => {
	await page.goto(`${DRAFTS}/playground/`);
	await expect(page.locator("j-bar .mid")).toHaveText(
		`${projects.length} projects`,
	);
	await expect(page.locator(".projects h3")).toHaveText(
		projects.map(({ title }) => title),
	);
});

test("external projects link straight out and say so", async ({ page }) => {
	await page.goto(`${DRAFTS}/playground/`);
	for (const { title, url } of external) {
		const link = page.locator(".project", {
			has: page.getByRole("heading", { name: title, exact: true }),
		});
		await expect(link).toHaveAttribute("href", url);
		await expect(link).toContainText("↗");
	}
	await expect(page.getByRole("link", { name: /Gameboy/ })).toHaveAttribute(
		"href",
		"/playground/gameboy-color/",
	);
});

test("a project page shows its date and links back in the bar", async ({
	page,
}) => {
	await page.goto(`${DRAFTS}/playground/gameboy-color/`);
	await expect(page.locator("j-bar .mid a")).toHaveAttribute(
		"href",
		"/playground/",
	);
	await expect(page.locator("j-bar .mid")).toContainText("Aug 2021");
});

test("the write-up dialog shows its glass frame around the pane", async ({
	page,
}) => {
	await page.goto(`${DRAFTS}/playground/gameboy-color/`);
	await page.getByRole("button", { name: "About Gameboy Color" }).click();
	const padding = await page.locator(".about").evaluate((el) => {
		const cs = getComputedStyle(el);
		return [cs.paddingLeft, cs.paddingRight, cs.paddingBottom];
	});
	expect(padding).toEqual(["5px", "5px", "5px"]);
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("the ⓘ button opens the write-up, and Escape closes it", async ({
		page,
	}) => {
		await page.goto(`${DRAFTS}/playground/gameboy-color/`);
		const about = page.getByRole("dialog", { name: "About Gameboy Color" });
		await expect(about).toBeHidden();
		await page.getByRole("button", { name: "About Gameboy Color" }).click();
		await expect(about).toBeVisible();
		await expect(
			about.getByText("work without JavaScript enabled"),
		).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(about).toBeHidden();
	});

	test("there is no inline fallback copy of the write-up", async ({
		page,
	}) => {
		await page.goto(`${DRAFTS}/playground/gameboy-color/`);
		await expect(page.locator("details")).toHaveCount(0);
	});
});

test.describe("projects that live here", () => {
	test("cards give the full date to screen readers and on hover", async ({
		page,
	}) => {
		await page.goto("/playground/");
		const card = page.getByRole("link", { name: /Skull.*Oct 7, 2021/ });
		const time = card.locator("time");
		await expect(time).toHaveAttribute("datetime", "2021-10-07");
		await expect(time).toHaveAttribute("title", "Oct 7, 2021");
	});

	test("their cards show a still picture and just the date", async ({
		page,
	}) => {
		await page.goto("/playground/");
		await expect(page.locator(".thumb")).toHaveCount(pieces.length);
		await expect(page.locator(".thumb input")).toHaveCount(0);
		await expect(
			page.locator(".project", { has: page.locator(".thumb") }).first(),
		).not.toContainText("Here");
		expect(
			await page.evaluate(
				() =>
					document
						.getAnimations()
						.filter((a) =>
							(a.effect as KeyframeEffect).target?.closest(
								".thumb",
							),
						).length,
			),
		).toBe(0);
	});

	test("every piece fits its page and animates only transform and opacity", async ({
		page,
	}, info) => {
		test.setTimeout(45_000);
		if (info.project.name === "phone")
			await page.setViewportSize({ width: 320, height: 640 });
		for (const { slug } of pieces) {
			await page.goto(`/playground/${slug}/`);
			const found = await page.evaluate(() => {
				const stage = document.querySelector(".artwork")!;
				// Demos made of real text have no image, so measure their root.
				const art =
					stage.querySelector("[role='img']") ??
					stage.firstElementChild!;
				const animations = document
					.getAnimations()
					.filter(
						(a) =>
							stage !== (a.effect as KeyframeEffect).target &&
							stage.contains((a.effect as KeyframeEffect).target),
					);
				const animated = animations.flatMap((a) =>
					(a.effect as KeyframeEffect)
						.getKeyframes()
						.flatMap(Object.keys),
				);
				const known = [
					"offset",
					"computedOffset",
					"easing",
					"composite",
					"transform",
					"opacity",
				];
				return {
					others: animated.filter((key) => !known.includes(key)),
					stopped: animations.filter((a) => {
						const timing = a.effect!.getTiming();
						return (
							timing.iterations !== Infinity || !timing.duration
						);
					}).length,
					overflow: Math.max(
						0,
						document.documentElement.scrollWidth - innerWidth,
						// Painted size, as scaling doesn't change layout size.
						stage.getBoundingClientRect().left -
							art.getBoundingClientRect().left,
						art.getBoundingClientRect().right -
							stage.getBoundingClientRect().right,
					),
				};
			});
			expect(found, slug).toEqual({
				others: [],
				stopped: 0,
				overflow: 0,
			});
		}
	});

	test("a piece waits for its window's entrance, then starts from its first frame", async ({
		page,
	}) => {
		await page.addInitScript(() => {
			const frames: { arrived: boolean; moved: boolean }[] = [];
			Object.assign(window, { frames });
			const sample = () => {
				const pane = document.querySelector(".project-window");
				if (pane)
					frames.push({
						arrived: getComputedStyle(pane).opacity === "1",
						moved: [...document.querySelectorAll(".ball")].some(
							(ball) =>
								new DOMMatrix(
									getComputedStyle(ball, "::before")
										.transform,
								).m42 !== 0,
						),
					});
				requestAnimationFrame(sample);
			};
			sample();
		});
		await page.goto("/playground/rainbow-loader/");
		const frames = () =>
			page.evaluate(
				() =>
					(
						window as unknown as {
							frames: { arrived: boolean; moved: boolean }[];
						}
					).frames,
			);
		await expect
			.poll(async () => (await frames()).some(({ moved }) => moved))
			.toBe(true);
		const seen = await frames();
		expect(seen.some(({ arrived }) => !arrived)).toBe(true);
		expect(seen.some(({ arrived, moved }) => moved && !arrived)).toBe(
			false,
		);
	});

	test("the window links to the project's source, beside its ⓘ button", async ({
		page,
	}) => {
		await page.goto("/playground/skull/");
		const bar = page.locator("#project .window-title");
		const link = bar.getByRole("link", { name: "Skull source on GitHub" });
		await expect(link).toHaveAttribute(
			"href",
			"https://github.com/joeleisner/joeleisner.com/tree/main/src/playground/skull",
		);
		const [source, about, whole] = await Promise.all(
			[link, bar.getByRole("button", { name: "About Skull" }), bar].map(
				async (el) => (await el.boundingBox())!,
			),
		);
		expect(about.x - (source.x + source.width)).toBeLessThan(12);
		expect(whole.x + whole.width - (about.x + about.width)).toBeLessThan(
			12,
		);
	});

	test("pieces move by default, and rest with reduced motion", async ({
		page,
	}) => {
		const running = () =>
			page.evaluate(
				() =>
					document
						.getAnimations()
						.filter((a) =>
							(a.effect as KeyframeEffect).target?.closest(
								".artwork *",
							),
						).length,
			);
		await page.goto("/playground/palindrome-loader/");
		expect(await running()).toBe(15);
		await page.emulateMedia({ reducedMotion: "reduce" });
		expect(await running()).toBe(0);
		// The site's own setting wins over the OS.
		await page.evaluate(() => {
			document.documentElement.dataset.motion = "full";
		});
		expect(await running()).toBe(15);
	});
});

const kiwi = "rgb(168, 248, 3)";

test("the Gameboy remembers its color", async ({ page }) => {
	await page.goto("/playground/gameboy-color/");
	await page.getByRole("radio", { name: "Kiwi" }).check();
	await expect(page.locator(".gameboy")).toHaveCSS("background-color", kiwi);
	await page.goto("/playground/");
	await page.goto("/playground/gameboy-color/");
	await expect(page.getByRole("radio", { name: "Kiwi" })).toBeChecked();
	await expect(page.locator(".gameboy")).toHaveCSS("background-color", kiwi);
});

test.describe("Gameboy without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("the picker still works, from the keyboard too", async ({ page }) => {
		await page.goto("/playground/gameboy-color/");
		const group = page.getByRole("group", { name: "Shell color" });
		await group.getByRole("radio", { name: "Berry" }).check();
		await page.keyboard.press("ArrowRight");
		await expect(group.getByRole("radio", { name: "Kiwi" })).toBeChecked();
		await expect(page.locator(".gameboy")).toHaveCSS(
			"background-color",
			kiwi,
		);
	});
});
