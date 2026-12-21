import { expect, test } from "vitest";
import {
	checkPair,
	contrastRatio,
	DARK_TEXT,
	onColor,
	resolveColor,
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

test("onColor picks whichever text color reads better", () => {
	expect(onColor("#1d3557")).toBe("#ffffff");
	expect(onColor("#6cb33a")).toBe(DARK_TEXT);
});

test("every built-in section pair has a readable text color", () => {
	for (const pair of [
		{ a1: "bondi", a2: "tangerine" },
		{ a1: "grape", a2: "lime" },
		{ a1: "strawberry", a2: "blueberry" },
	]) {
		expect(checkPair(pair).failures).toEqual([]);
	}
});

test("a mid-gray accent fails because neither text color reaches 4.5:1", () => {
	const result = checkPair({ a1: "grape", a2: "#777777" });
	expect(result.ok).toBe(false);
	expect(result.failures[0]).toMatch(/a2/);
});
