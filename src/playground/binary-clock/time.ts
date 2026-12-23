/** The bits in a column, top to bottom. */
export const BITS = [8, 4, 2, 1] as const;

export const FORMATS = ["12", "24"] as const;
export type Format = (typeof FORMATS)[number];

const pad = (value: number) => String(value).padStart(2, "0");

/** The digits each part of the clock face shows, as two-character strings. */
export function faceDigits(hours: number, minutes: number, seconds: number) {
	return {
		hours12: pad(hours % 12 || 12),
		hours24: pad(hours),
		minutes: pad(minutes),
		seconds: pad(seconds),
	};
}

/** The same time in words, for the readout. */
export function readout(
	format: Format,
	hours: number,
	minutes: number,
	seconds: number,
) {
	const rest = `${pad(minutes)}:${pad(seconds)}`;
	return format === "24"
		? `${pad(hours)}:${rest}`
		: `${hours % 12 || 12}:${rest} ${hours < 12 ? "AM" : "PM"}`;
}

/** Whether a bit's dot is lit for a digit. */
export const isLit = (digit: string, bit: number) =>
	(Number(digit) & bit) !== 0;
