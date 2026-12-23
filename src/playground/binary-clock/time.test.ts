import { describe, expect, it } from "vitest";
import { BITS, faceDigits, isLit, readout } from "./time";

describe("faceDigits", () => {
	it("pads every part to two digits", () => {
		expect(faceDigits(9, 5, 0)).toEqual({
			hours12: "09",
			hours24: "09",
			minutes: "05",
			seconds: "00",
		});
	});

	it.each([
		[0, "12", "00"],
		[11, "11", "11"],
		[12, "12", "12"],
		[13, "01", "13"],
		[23, "11", "23"],
	])("shows hour %i as %s and %s", (hour, hours12, hours24) => {
		expect(faceDigits(hour, 0, 0)).toMatchObject({ hours12, hours24 });
	});
});

describe("readout", () => {
	it.each([
		[0, "12:08:42 AM", "00:08:42"],
		[9, "9:08:42 AM", "09:08:42"],
		[12, "12:08:42 PM", "12:08:42"],
		[22, "10:08:42 PM", "22:08:42"],
	])("reads hour %i in both formats", (hour, twelve, twentyFour) => {
		expect(readout("12", hour, 8, 42)).toBe(twelve);
		expect(readout("24", hour, 8, 42)).toBe(twentyFour);
	});
});

describe("isLit", () => {
	it("lights the bits that add up to the digit", () => {
		for (let digit = 0; digit < 10; digit++) {
			const sum = BITS.filter((bit) => isLit(String(digit), bit)).reduce(
				(total, bit) => total + bit,
				0,
			);
			expect(sum).toBe(digit);
		}
	});
});
