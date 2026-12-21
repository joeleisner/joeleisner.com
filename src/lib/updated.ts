import { execFileSync } from "node:child_process";

/** The last commit's calendar day (YYYY-MM-DD), or "" outside a git checkout. */
function lastCommitDay(): string {
	try {
		return execFileSync("git", ["log", "-1", "--format=%cs"], {
			encoding: "utf8",
			stdio: ["ignore", "pipe", "ignore"],
		}).trim();
	} catch {
		return "";
	}
}

/** When the site last changed: the last commit's day, else the build day. */
export function lastUpdated(day = lastCommitDay(), now = new Date()): Date {
	return /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(day) : now;
}
