type Dated = { data: { date: Date; draft?: boolean } };

/** Drop `draft: true` entries from production builds; keep them in dev. */
export function published<T extends { data: { draft?: boolean } }>(
	entries: T[],
	prod = import.meta.env.PROD,
): T[] {
	return prod ? entries.filter((entry) => !entry.data.draft) : entries;
}

/** Sort by `data.date`, newest first. Returns a new array. */
export function newestFirst<T extends Dated>(entries: T[]): T[] {
	return [...entries].sort(
		(a, b) => b.data.date.getTime() - a.data.date.getTime(),
	);
}
