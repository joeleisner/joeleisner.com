import { expect, test } from "vitest";
import { isCurrent, normalizePath } from "./paths";

test("trailing slashes are removed", () => {
	expect(normalizePath("/blog/")).toBe("/blog");
	expect(normalizePath("/blog")).toBe("/blog");
});

test("root stays root", () => {
	expect(normalizePath("/")).toBe("/");
	expect(normalizePath("")).toBe("/");
});

test("a section link is current on the section and its children", () => {
	expect(isCurrent("/blog/", "/blog")).toBe(true);
	expect(isCurrent("/blog/starting-over/", "/blog")).toBe(true);
	expect(isCurrent("/blogroll/", "/blog")).toBe(false);
});

test("home is current only on the homepage", () => {
	expect(isCurrent("/", "/")).toBe(true);
	expect(isCurrent("/blog/", "/")).toBe(false);
});
