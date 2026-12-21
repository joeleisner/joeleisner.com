import { expect, test } from "vitest";
import { newestFirst, published } from "./content";

const entry = (id: string, date: string, draft = false) => ({
	id,
	data: { date: new Date(date), draft },
});

test("drafts are dropped in production", () => {
	const entries = [
		entry("real", "2026-01-01"),
		entry("fake", "2026-02-01", true),
	];
	expect(published(entries, true).map((e) => e.id)).toEqual(["real"]);
});

test("drafts are kept in development", () => {
	const entries = [
		entry("real", "2026-01-01"),
		entry("fake", "2026-02-01", true),
	];
	expect(published(entries, false).map((e) => e.id)).toEqual([
		"real",
		"fake",
	]);
});

test("newestFirst sorts by date, newest first, without mutating", () => {
	const entries = [
		entry("old", "2020-01-01"),
		entry("new", "2026-01-01"),
		entry("mid", "2023-01-01"),
	];
	expect(newestFirst(entries).map((e) => e.id)).toEqual([
		"new",
		"mid",
		"old",
	]);
	expect(entries[0].id).toBe("old");
});
