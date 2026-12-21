import { getCollection } from "astro:content";

/** Joel's profile links (welcome window and footer), in display order. */
export async function profileLinks() {
	const links = await getCollection("links");
	return links.map(({ data }) => data).sort((a, b) => a.order - b.order);
}
