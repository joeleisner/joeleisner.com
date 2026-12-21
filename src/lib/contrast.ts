/*
	Build-time contrast check (WCAG 2.1 AA) for accent pairs, used on
	Playground projects' `colors` overrides (spec §7). Each accent must be
	able to carry text: either white or dark ink must reach 4.5:1 on it.
*/

export const palette = {
	tangerine: "#f0822a",
	bondi: "#129aa6",
	lime: "#6cb33a",
	grape: "#7a4aa6",
	blueberry: "#2a6fc4",
	strawberry: "#d63852",
} as const;

export type PaletteName = keyof typeof palette;

export const LIGHT_TEXT = "#ffffff";
export const DARK_TEXT = "#1b120b";
export const AA = 4.5;

export function resolveColor(color: string): string {
	if (/^#[0-9a-f]{6}$/i.test(color)) return color.toLowerCase();
	if (color in palette) return palette[color as PaletteName];
	throw new Error(
		`Unknown color "${color}": use a palette name (${Object.keys(palette).join(", ")}) or #rrggbb.`,
	);
}

function luminance(hex: string): number {
	const n = Number.parseInt(hex.slice(1), 16);
	const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
		const s = c / 255;
		return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
	const [hi, lo] = [
		luminance(resolveColor(a)),
		luminance(resolveColor(b)),
	].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

/** White or dark ink, whichever reads better on `bg`. */
export function onColor(bg: string): string {
	return contrastRatio(LIGHT_TEXT, bg) >= contrastRatio(DARK_TEXT, bg)
		? LIGHT_TEXT
		: DARK_TEXT;
}

export function checkPair(pair: { a1: string; a2: string }): {
	ok: boolean;
	failures: string[];
} {
	const failures: string[] = [];
	for (const key of ["a1", "a2"] as const) {
		const ratio = contrastRatio(onColor(pair[key]), pair[key]);
		if (ratio < AA)
			failures.push(
				`${key} ${pair[key]}: best text contrast ${ratio.toFixed(2)}:1 is under ${AA}:1`,
			);
	}
	return { ok: failures.length === 0, failures };
}
