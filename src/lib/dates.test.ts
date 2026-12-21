import { expect, test } from "vitest";
import { formatDate, formatMonthYear } from "./dates";

test("dates format in UTC so front matter days never shift", () => {
	const d = new Date("2026-12-01");
	expect(formatMonthYear(d)).toBe("Dec 2026");
	expect(formatDate(d)).toBe("Dec 1, 2026");
});
