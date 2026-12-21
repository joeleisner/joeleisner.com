import { existsSync, readFileSync } from "node:fs";
import { mf2 } from "microformats-parser";

export const SITE = "https://joeleisner.com/";

export function page(path: string) {
	const file = `dist/${path.replace(/^\//, "")}${path.endsWith(".html") ? "" : "index.html"}`;
	if (!existsSync(file))
		throw new Error(
			`${file} missing: run \`pnpm build\` first (pnpm test:build does).`,
		);
	const html = readFileSync(file, "utf8");
	return { html, parsed: mf2(html, { baseUrl: new URL(path, SITE).href }) };
}
