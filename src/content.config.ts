import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const draft = z.boolean().default(false);

/** Long-form posts. */
const blog = defineCollection({
	loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		date: z.coerce.date(),
		updated: z.coerce.date().optional(),
		draft,
	}),
});

/** Internal playground projects: src/playground/<slug>/readme.md (+ Demo.astro). */
const playground = defineCollection({
	loader: glob({
		base: "./src/playground",
		pattern: "*/readme.md",
		generateId: ({ entry }) => entry.split("/")[0],
	}),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		date: z.coerce.date(),
		colors: z.object({ a1: z.string(), a2: z.string() }).optional(),
		draft,
	}),
});

/** External projects: their own domain or a URL elsewhere. */
const external = defineCollection({
	loader: file("src/content/external.json"),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		date: z.coerce.date(),
		url: z.url(),
		draft,
	}),
});

/** Résumé rows, newest first by `start`. */
const resume = defineCollection({
	loader: file("src/content/resume.json"),
	schema: z.object({
		role: z.string(),
		org: z.string(),
		start: z.string(),
		end: z.string().optional(),
		draft,
	}),
});

/** Profile links, shown in the welcome window and the footer. */
const links = defineCollection({
	loader: file("src/content/links.json"),
	schema: z.object({
		label: z.string(),
		href: z.url(),
		order: z.number(),
	}),
});

export const collections = { blog, playground, external, resume, links };
