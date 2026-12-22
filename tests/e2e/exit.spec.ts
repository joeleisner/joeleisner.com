import { expect, type Locator, test } from "@playwright/test";
import { DRAFTS } from "./helpers";

type Frame = { opacity: number; moved: boolean };

/** Records every frame in which the element is still visible but no longer open. */
async function recordExit(owner: Locator, moving: Locator) {
	const target = await moving.elementHandle();
	await owner.evaluate((el, moving) => {
		const frames: Frame[] = [];
		(window as unknown as { exit: Frame[] }).exit = frames;
		const sample = () => {
			const open = el.matches("[open], :popover-open");
			if (
				!open &&
				moving?.checkVisibility({ visibilityProperty: true })
			) {
				const { opacity, transform } = getComputedStyle(moving);
				const { m42 } = new DOMMatrix(transform);
				frames.push({
					opacity: Number(opacity),
					moved: Math.abs(m42) > 0.5,
				});
			}
			requestAnimationFrame(sample);
		};
		sample();
	}, target);
	return () =>
		owner
			.page()
			.evaluate(() => (window as unknown as { exit: Frame[] }).exit);
}

const partWay = (frames: Frame[]) =>
	frames.filter(({ opacity }) => opacity > 0 && opacity < 1);

for (const how of ["the Menu button", "Escape", "a click outside"]) {
	test(`the menu slides out when closed with ${how}`, async ({ page }) => {
		await page.goto("/");
		const button = page.getByRole("button", { name: "Menu" });
		const menu = page.locator("#site-menu");
		const card = menu.locator(".menu-card");
		await button.click();
		await expect(card).toHaveCSS("opacity", "1");
		const frames = await recordExit(menu, card);
		if (how === "Escape") await page.keyboard.press("Escape");
		else if (how === "the Menu button") await button.click();
		else await page.mouse.click(5, 300);
		await expect(menu).toBeHidden();
		await expect(card).toBeHidden();
		expect(partWay(await frames()).some(({ moved }) => moved)).toBe(true);
	});
}

for (const how of ["Close", "Escape"]) {
	test(`Settings animates out when closed with ${how}`, async ({ page }) => {
		await page.goto("/");
		await page.getByRole("button", { name: "Menu" }).click();
		await page.getByRole("button", { name: /Settings/ }).click();
		const dialog = page.locator("dialog.settings");
		await expect(dialog).toHaveCSS("opacity", "1");
		const frames = await recordExit(dialog, dialog);
		if (how === "Escape") await page.keyboard.press("Escape");
		else await dialog.getByRole("button", { name: "Close" }).click();
		await expect(dialog).toBeHidden();
		expect(partWay(await frames()).some(({ moved }) => moved)).toBe(true);
	});
}

test("a project's write-up animates out", async ({ page }) => {
	await page.goto(`${DRAFTS}/playground/gameboy-color/`);
	await page.getByRole("button", { name: "About Gameboy Color" }).click();
	const about = page.locator(".about");
	await expect(about).toHaveCSS("opacity", "1");
	const frames = await recordExit(about, about);
	await about.getByRole("button", { name: "Close" }).click();
	await expect(about).toBeHidden();
	expect(partWay(await frames()).some(({ moved }) => moved)).toBe(true);
});

test("with reduced motion the exits fade without moving", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto("/");
	await page.getByRole("button", { name: "Menu" }).click();
	await page.getByRole("button", { name: /Settings/ }).click();
	const dialog = page.locator("dialog.settings");
	await expect(dialog).toHaveCSS("opacity", "1");
	const frames = await recordExit(dialog, dialog);
	await page.keyboard.press("Escape");
	await expect(dialog).toBeHidden();
	const seen = await frames();
	expect(partWay(seen).length).toBeGreaterThan(0);
	expect(seen.some(({ moved }) => moved)).toBe(false);
});

test("closed pop-ups stay out of the tab order", async ({ page }) => {
	await page.goto("/");
	await page.getByRole("button", { name: "Menu" }).focus();
	await page.keyboard.press("Tab");
	expect(
		await page.evaluate(
			() =>
				document.activeElement?.closest(
					"#site-menu, dialog.settings",
				) ?? null,
		),
	).toBeNull();
});
