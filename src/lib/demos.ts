import type { AstroComponentFactory } from "astro/runtime/server/index.js";

const demos = import.meta.glob<{ default: AstroComponentFactory }>(
	"../playground/*/Demo.astro",
	{ eager: true },
);

/** The Demo.astro beside an internal project's readme.md. */
export function demoFor(id: string): AstroComponentFactory {
	const demo = demos[`../playground/${id}/Demo.astro`]?.default;
	if (!demo)
		throw new Error(
			`Playground "${id}" needs a Demo.astro beside its readme.md.`,
		);
	return demo;
}
