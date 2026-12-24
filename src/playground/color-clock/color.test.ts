import { describe, expect, it } from "vitest";
import { AA, contrastRatio } from "../../lib/contrast";
import { timeColor } from "./color";

describe("timeColor", () => {
	it.each([
		[0, "#120805", "#000805"],
		[9, "#090805", "#090805"],
		[12, "#120805", "#120805"],
		[22, "#100805", "#220805"],
	])("turns hour %i into a color in both formats", (hour, twelve, day) => {
		expect(timeColor("12", hour, 8, 5)).toBe(twelve);
		expect(timeColor("24", hour, 8, 5)).toBe(day);
	});

	it("is always dark enough for the clock's text", () => {
		// The brightest color: every channel at its highest.
		const brightest = timeColor("24", 23, 59, 59);
		expect(contrastRatio("#ffffff", brightest)).toBeGreaterThan(AA);
		// --ink-2 in Cocoa, for the "stopped" note.
		expect(contrastRatio("#d6c4ae", brightest)).toBeGreaterThan(AA);
	});
});
