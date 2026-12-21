import { expect, test } from "vitest";
import { formatDate } from "./dates";
import { lastUpdated } from "./updated";

test("the site's date is the last commit's day", () => {
	expect(formatDate(lastUpdated("2026-12-21"))).toBe("Dec 21, 2026");
});

test("without git history it falls back to the build date", () => {
	const now = new Date("2027-01-02T12:00:00Z");
	expect(lastUpdated("", now)).toBe(now);
});
