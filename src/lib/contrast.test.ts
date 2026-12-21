import { expect, test } from "vitest";
import {
	accentStyle,
	checkPair,
	contrastRatio,
	mixOklab,
	resolveColor,
	sectionPairs,
} from "./contrast";

test("contrast ratio matches WCAG for the extremes", () => {
	expect(contrastRatio("#ffffff", "#000000")).toBeCloseTo(21, 1);
	expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
	expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
});

test("palette names resolve to their hex values", () => {
	expect(resolveColor("lime")).toBe("#6cb33a");
	expect(resolveColor("#123456")).toBe("#123456");
	expect(() => resolveColor("chartreuse")).toThrow(/Unknown color/);
});

test("oklab mixing matches CSS color-mix at the ends and moves toward the target", () => {
	expect(mixOklab("#129aa6", "#ffffff", 0)).toBe("#129aa6");
	expect(mixOklab("#129aa6", "#ffffff", 1)).toBe("#ffffff");
	expect(
		contrastRatio(mixOklab("#7a4aa6", "#ffffff", 0.3), "#000000"),
	).toBeGreaterThan(contrastRatio("#7a4aa6", "#000000"));
});

test("every built-in section pair passes without heavy shading", () => {
	for (const pair of Object.values(sectionPairs)) {
		expect(checkPair(pair).failures).toEqual([]);
	}
});

test("an accent too dark to carry dark gel text fails", () => {
	const result = checkPair({ a1: "grape", a2: "#101030" });
	expect(result.ok).toBe(false);
	expect(result.failures[0]).toMatch(/a2/);
});

test("an accent too bright to carry white text on Cocoa glass fails", () => {
	const result = checkPair({ a1: "#ffff00", a2: "lime" });
	expect(result.ok).toBe(false);
	expect(result.failures[0]).toMatch(/a1/);
});

test("accentStyle emits the accents and the shades each surface's text needs", () => {
	const style = accentStyle({ a1: "grape", a2: "lime" });
	expect(style).toContain("--a1: #7a4aa6");
	expect(style).toContain("--a2: #6cb33a");
	for (const token of [
		"--a1-lift",
		"--a1-sink",
		"--a1-ink",
		"--a2-face",
		"--a2-ink",
	])
		expect(style).toContain(`${token}: #`);
});
