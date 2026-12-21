import { getCollection } from "astro:content";
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { newestFirst, published } from "../lib/content";

export async function GET(context: APIContext) {
	const posts = newestFirst(published(await getCollection("blog")));
	return rss({
		title: "Joel Eisner's blog",
		description: "Long-form writing from Joel Eisner.",
		site: context.site ?? "https://joeleisner.com",
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.date,
			link: `/blog/${post.id}/`,
		})),
		customData: "<language>en-us</language>",
	});
}
