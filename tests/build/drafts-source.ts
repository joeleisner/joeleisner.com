import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Every `draft: true` entry in the source content, as the slug, or title and URL, it would be published under. */
export function draftIds(): string[] {
	const ids: string[] = [];
	const isDraft = (markdown: string) =>
		/^---[\s\S]*?^draft:\s*true\s*$[\s\S]*?^---/m.test(markdown);
	for (const file of readdirSync("src/content/blog", {
		recursive: true,
	}) as string[]) {
		if (
			file.endsWith(".md") &&
			isDraft(readFileSync(join("src/content/blog", file), "utf8"))
		)
			ids.push(file.replace(/\.md$/, ""));
	}
	for (const dir of readdirSync("src/playground")) {
		try {
			if (
				isDraft(
					readFileSync(
						join("src/playground", dir, "readme.md"),
						"utf8",
					),
				)
			)
				ids.push(dir);
		} catch {}
	}
	for (const file of ["src/content/external.json"]) {
		// Not the id: it is never rendered, and a short one can match other text.
		for (const entry of JSON.parse(readFileSync(file, "utf8")))
			if (entry.draft) ids.push(entry.title, entry.url);
	}
	return ids;
}

/** Every built HTML/XML file's text, keyed by path. */
export function builtFiles(): Map<string, string> {
	const files = new Map<string, string>();
	for (const file of readdirSync("dist", { recursive: true }) as string[]) {
		if (/\.(html|xml)$/.test(file))
			files.set(file, readFileSync(join("dist", file), "utf8"));
	}
	return files;
}
