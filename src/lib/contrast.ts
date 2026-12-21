/*
	Build-time contrast planning (WCAG 2.1 AA) for accent pairs.

	Text on the chrome sits over gradients and gloss, which CSS can't check
	and axe can't measure. So the build works out, per accent, the smallest
	shade change that keeps the text readable, and emits it as tokens:

	  --a1-lift  Cream glass tint: --a1 lifted toward white until dark ink reads on it
	  --a1-sink  Cocoa glass tint: --a1 sunk toward black until white reads on it, under the gloss
	  --a1-ink   dark ink tinted by --a1 (Cream glass text)
	  --a2-face  gel face: --a2 lifted until dark ink reads on it (Aqua buttons carry dark text)
	  --a2-ink   dark ink tinted by --a2 (gel text)

	A shade change above MAX_SHIFT fails the check: the color would no longer
	look like the one chosen. tests/e2e/surface-contrast.spec.ts measures the
	rendered result in the browser.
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
export type Pair = { a1: string; a2: string };

/** Each section's pair (spec §4). The CSS [data-section] rules mirror these as a fallback. */
export const sectionPairs = {
	home: { a1: "bondi", a2: "tangerine" },
	playground: { a1: "grape", a2: "lime" },
	blog: { a1: "strawberry", a2: "blueberry" },
} satisfies Record<string, Pair>;

export const AA = 4.5;
export const MAX_SHIFT = 0.45;
/** Head-room over 4.5:1 for the gradient bands and anti-aliasing. */
const TARGET = 5;
/** Strength of the Cocoa glass gloss (surfaces.css), which white text must clear. */
const COCOA_GLOSS = 0.12;
const INK_DEPTH = 0.8;

export function resolveColor(color: string): string {
	if (/^#[0-9a-f]{6}$/i.test(color)) return color.toLowerCase();
	if (color in palette) return palette[color as PaletteName];
	throw new Error(
		`Unknown color "${color}": use a palette name (${Object.keys(palette).join(", ")}) or #rrggbb.`,
	);
}

const toLinear = (c: number) =>
	c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const toGamma = (c: number) =>
	c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;

function rgb(hex: string): number[] {
	const n = Number.parseInt(resolveColor(hex).slice(1), 16);
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255);
}

function hex(channels: number[]): string {
	return `#${channels
		.map((c) =>
			Math.round(Math.min(1, Math.max(0, c)) * 255)
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

function toOklab(color: string): number[] {
	const [r, g, b] = rgb(color).map(toLinear);
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	];
}

function fromOklab([L, A, B]: number[]): string {
	const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
	const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
	const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
	return hex(
		[
			4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
			-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
			-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
		].map(toGamma),
	);
}

/** CSS `color-mix(in oklab, a, b amount)`. */
export function mixOklab(a: string, b: string, amount: number): string {
	if (amount <= 0) return resolveColor(a);
	if (amount >= 1) return resolveColor(b);
	const [x, y] = [toOklab(a), toOklab(b)];
	return fromOklab(x.map((v, i) => v + (y[i] - v) * amount));
}

/** sRGB alpha blend: `top` at `alpha` over `bottom` (what gloss layers do). */
function over(top: string, alpha: number, bottom: string): string {
	const [t, b] = [rgb(top), rgb(bottom)];
	return hex(t.map((c, i) => c * alpha + b[i] * (1 - alpha)));
}

function luminance(color: string): number {
	const [r, g, b] = rgb(color).map(toLinear);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

/** Smallest mix of `color` toward `toward` for which `passes` holds (0–1 in 1% steps). */
function shift(
	color: string,
	toward: string,
	passes: (shade: string) => boolean,
): number {
	for (let step = 0; step <= 100; step++)
		if (passes(mixOklab(color, toward, step / 100))) return step / 100;
	return 1;
}

export type AccentPlan = {
	lift: number;
	sink: number;
	face: number;
	tokens: Record<
		"--a1-lift" | "--a1-sink" | "--a1-ink" | "--a2-face" | "--a2-ink",
		string
	>;
};

export function planPair(pair: Pair): AccentPlan {
	const [a1, a2] = [resolveColor(pair.a1), resolveColor(pair.a2)];
	const a1Ink = mixOklab(a1, "#000000", INK_DEPTH);
	const a2Ink = mixOklab(a2, "#000000", INK_DEPTH);
	const lift = shift(a1, "#ffffff", (s) => contrastRatio(a1Ink, s) >= TARGET);
	const sink = shift(
		a1,
		"#000000",
		(s) =>
			contrastRatio("#ffffff", over("#ffffff", COCOA_GLOSS, s)) >= TARGET,
	);
	// The gel's darkest band is its face darkened 6% (surfaces.css).
	const face = shift(
		a2,
		"#ffffff",
		(s) => contrastRatio(a2Ink, mixOklab(s, "#000000", 0.06)) >= TARGET,
	);
	return {
		lift,
		sink,
		face,
		tokens: {
			"--a1-lift": mixOklab(a1, "#ffffff", lift),
			"--a1-sink": mixOklab(a1, "#000000", sink),
			"--a1-ink": a1Ink,
			"--a2-face": mixOklab(a2, "#ffffff", face),
			"--a2-ink": a2Ink,
		},
	};
}

export function checkPair(pair: Pair): { ok: boolean; failures: string[] } {
	const { lift, sink, face } = planPair(pair);
	const pct = (n: number) => `${Math.round(n * 100)}%`;
	const failures = [
		lift > MAX_SHIFT &&
			`a1 ${pair.a1}: Cream glass needs ${pct(lift)} lift for dark text to reach ${AA}:1`,
		sink > MAX_SHIFT &&
			`a1 ${pair.a1}: Cocoa glass needs ${pct(sink)} darkening for white text to reach ${AA}:1`,
		face > MAX_SHIFT &&
			`a2 ${pair.a2}: gel needs ${pct(face)} lift for dark text to reach ${AA}:1`,
	].filter((f): f is string => Boolean(f));
	return { ok: failures.length === 0, failures };
}

/** Inline style for <body>: the pair plus the shades its surfaces' text needs. */
export function accentStyle(pair: Pair): string {
	const tokens = {
		"--a1": resolveColor(pair.a1),
		"--a2": resolveColor(pair.a2),
		...planPair(pair).tokens,
	};
	return Object.entries(tokens)
		.map(([key, value]) => `${key}: ${value}`)
		.join("; ");
}
