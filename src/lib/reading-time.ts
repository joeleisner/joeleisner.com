const WORDS_PER_MINUTE = 200;

/** Whole minutes to read Markdown `text`, ignoring code fences; at least 1. */
export function readingTime(text: string): number {
	const prose = text.replace(/^(```|~~~)[\s\S]*?^\1/gm, " ");
	const words = prose.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0;
	return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
