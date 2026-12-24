import { type Format, faceDigits } from "../binary-clock/time";

/** The time as a hex color: hours are red, minutes green, seconds blue. */
export function timeColor(
	format: Format,
	hours: number,
	minutes: number,
	seconds: number,
) {
	const digits = faceDigits(hours, minutes, seconds);
	const red = format === "24" ? digits.hours24 : digits.hours12;
	return `#${red}${digits.minutes}${digits.seconds}`;
}
