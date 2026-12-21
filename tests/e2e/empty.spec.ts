import { expect, test } from "@playwright/test";
import { surfaceContrast } from "./lib/surface-contrast";

// The production build has no drafts, so unpublished collections are empty there.
for (const section of ["Playground", "Blog"]) {
	for (const scheme of ["light", "dark"] as const) {
		test(`${section} shows a readable empty state on the paper (${scheme})`, async ({
			page,
		}) => {
			await page.emulateMedia({ colorScheme: scheme });
			await page.goto(`/${section.toLowerCase()}/`);
			test.skip(
				(await page.locator("main .window").count()) > 0,
				"has published entries",
			);
			const empty = page.getByRole("region", { name: section });
			await expect(empty).toContainText("Nothing here yet");
			for (const p of await empty.locator("p").all())
				expect((await surfaceContrast(p)).ratio).toBeGreaterThanOrEqual(
					4.5,
				);
		});
	}
}
