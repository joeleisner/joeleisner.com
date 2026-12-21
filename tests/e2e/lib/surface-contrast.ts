import type { Locator } from "@playwright/test";
import sharp from "sharp";

const lum = ([r, g, b]: number[]) => {
	const [R, G, B] = [r, g, b].map((c) => {
		const s = c / 255;
		return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * R + 0.7152 * G + 0.0722 * B;
};
const ratio = (a: number, b: number) =>
	(Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/**
 * Worst-case contrast of an element's text against what is actually painted
 * behind its glyphs (gradients, gloss and glass included). The text is made
 * transparent, the area under its line boxes is captured, and the text color
 * is compared with the 2nd-percentile worst background pixel.
 */
export async function surfaceContrast(
	el: Locator,
): Promise<{ ratio: number; text: string }> {
	await el.scrollIntoViewIfNeeded();
	const info = await el.evaluate((node) => {
		const range = document.createRange();
		range.selectNodeContents(node);
		const glyphs = range.getBoundingClientRect();
		// Keep the sample inside the element's padding box, off its border
		// (a full pixel, as fractional positions smear the border into the next one).
		const box = node.getBoundingClientRect();
		const cs = getComputedStyle(node);
		const top = Math.max(
			glyphs.top,
			box.top + Number.parseFloat(cs.borderTopWidth) + 1,
		);
		const bottom = Math.min(
			glyphs.bottom,
			box.bottom - Number.parseFloat(cs.borderBottomWidth) - 1,
		);
		const left = Math.max(
			glyphs.left,
			box.left + Number.parseFloat(cs.borderLeftWidth) + 1,
		);
		const right = Math.min(
			glyphs.right,
			box.right - Number.parseFloat(cs.borderRightWidth) - 1,
		);
		const r = {
			x: left,
			y: top,
			width: right - left,
			height: bottom - top,
		};
		const color = cs.color;
		const style = (node as HTMLElement).style;
		style.setProperty("color", "transparent", "important");
		style.setProperty("text-shadow", "none", "important");
		for (const child of node.querySelectorAll<HTMLElement>("*")) {
			child.style.setProperty("color", "transparent", "important");
			child.style.setProperty("text-shadow", "none", "important");
		}
		return { x: r.x, y: r.y, width: r.width, height: r.height, color };
	});
	const page = el.page();
	const png = await page.screenshot({
		clip: {
			x: info.x,
			y: info.y,
			width: Math.max(1, info.width),
			height: Math.max(1, info.height),
		},
		animations: "disabled",
	});
	await el.evaluate((node) => {
		for (const n of [
			node,
			...node.querySelectorAll<HTMLElement>("*"),
		] as HTMLElement[]) {
			n.style.removeProperty("color");
			n.style.removeProperty("text-shadow");
		}
	});
	const { data, info: meta } = await sharp(png)
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	const text = info.color
		.match(/[\d.]+/g)!
		.slice(0, 3)
		.map(Number);
	const textLum = lum(text);
	const ratios: number[] = [];
	for (let i = 0; i < data.length; i += meta.channels)
		ratios.push(ratio(textLum, lum([data[i], data[i + 1], data[i + 2]])));
	ratios.sort((a, b) => a - b);
	return {
		ratio: ratios[Math.floor(ratios.length * 0.02)],
		text: info.color,
	};
}
