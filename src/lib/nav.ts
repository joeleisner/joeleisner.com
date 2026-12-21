import type { Section } from "../layouts/Base.astro";

export type NavItem = {
	section: Section;
	href: string;
	label: string;
	/** CSS custom properties for the split chip. */
	c1: string;
	c2: string;
};

export const nav: NavItem[] = [
	{
		section: "home",
		href: "/",
		label: "Home",
		c1: "var(--bondi)",
		c2: "var(--tangerine)",
	},
	{
		section: "playground",
		href: "/playground/",
		label: "Playground",
		c1: "var(--grape)",
		c2: "var(--lime)",
	},
	{
		section: "blog",
		href: "/blog/",
		label: "Blog",
		c1: "var(--strawberry)",
		c2: "var(--blueberry)",
	},
];
