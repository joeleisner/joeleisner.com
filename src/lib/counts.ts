import { getCollection } from "astro:content";
import { published } from "./content";

/** Counts shown in the menu and the header's middle slot. */
export async function siteCounts() {
	const [internal, external, posts] = await Promise.all([
		getCollection("playground"),
		getCollection("external"),
		getCollection("blog"),
	]);
	return {
		playground: published(internal).length + published(external).length,
		blog: published(posts).length,
	};
}
