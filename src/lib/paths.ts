/** Strip trailing slashes so `/blog` and `/blog/` compare equal. */
export function normalizePath(path: string): string {
	return path.replace(/\/+$/, "") || "/";
}

/** Is `href` the current section for `pathname` (the section itself or one of its children)? */
export function isCurrent(pathname: string, href: string): boolean {
	const path = normalizePath(pathname);
	const target = normalizePath(href);
	if (target === "/") return path === "/";
	return path === target || path.startsWith(`${target}/`);
}
