import { expect, test } from "vitest";
import { builtFiles, draftIds } from "./drafts-source";

test("the draft list is read from the content's draft flags", () => {
	expect(draftIds().length).toBeGreaterThan(0);
});

test("no draft entry appears anywhere in the build, RSS or sitemap", () => {
	const leaks: string[] = [];
	for (const [path, text] of builtFiles())
		for (const id of draftIds())
			if (text.includes(id)) leaks.push(`${id} in ${path}`);
	expect(leaks).toEqual([]);
});

test("the leak check catches a draft id in a built file", () => {
	const ids = draftIds();
	const fake = new Map([
		["rss.xml", `<item><link>/blog/${ids[0]}/</link></item>`],
	]);
	expect(
		[...fake].some(([, text]) => ids.some((id) => text.includes(id))),
	).toBe(true);
});
