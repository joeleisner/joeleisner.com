import { getCollection } from "astro:content";
import type { APIContext } from "astro";
import { newestFirst, published } from "../lib/content";

/** Static routes, found from the page files: no [params], 404 or dev pages. */
const staticPaths = Object.keys(import.meta.glob("./**/*.astro"))
	.filter((file) => !/\[|^\.\/404\.astro$|^\.\/dev\//.test(file))
	.map((file) => file.replace(/^\./, "").replace(/(index)?\.astro$/, ""))
	.map((path) => (path.endsWith("/") ? path : `${path}/`))
	.sort();

/** One flat sitemap at /sitemap.xml, the address Backporch polls for new posts. */
export async function GET(context: APIContext) {
	const site = context.site ?? "https://joeleisner.com";
	const posts = newestFirst(published(await getCollection("blog")));
	const projects = newestFirst(published(await getCollection("playground")));

	const pages: { path: string; lastmod?: Date }[] = [
		...staticPaths.map((path) => ({ path })),
		...projects.map(({ id }) => ({ path: `/playground/${id}/` })),
		...posts.map(({ id, data }) => ({
			path: `/blog/${id}/`,
			lastmod: data.updated ?? data.date,
		})),
	];

	const urls = pages.map(({ path, lastmod }) => {
		const loc = new URL(path, site).href.replaceAll("&", "&amp;");
		const date = lastmod?.toISOString().slice(0, 10);
		return `\t<url><loc>${loc}</loc>${date ? `<lastmod>${date}</lastmod>` : ""}</url>`;
	});

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`,
		{ headers: { "Content-Type": "application/xml; charset=utf-8" } },
	);
}
