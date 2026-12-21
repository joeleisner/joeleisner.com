import { expect, test } from "vitest";
import { readingTime } from "./reading-time";

const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");

test("reading time is minutes at 200 words a minute, rounded up", () => {
	expect(readingTime(words(1000))).toBe(5);
	expect(readingTime(words(1001))).toBe(6);
});

test("short or empty text still reads as one minute", () => {
	expect(readingTime("")).toBe(1);
	expect(readingTime(words(12))).toBe(1);
});

test("code fences and markdown punctuation don't count as words", () => {
	expect(
		readingTime(
			`${words(200)}\n\n\`\`\`css\n${words(5000)}\n\`\`\`\n\n## ---`,
		),
	).toBe(1);
});
