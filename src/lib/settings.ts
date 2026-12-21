/*
	Site-level preferences. Each one is "system" (follow the OS) or an override.
	`resolveSettings` and `applySettings` must stay self-contained: their
	source is inlined into <head> to apply overrides before first paint.
*/

export type Theme = "system" | "light" | "dark";
export type Level = "system" | "reduce" | "full";
export type Settings = { theme: Theme; motion: Level; transparency: Level };

export const SETTINGS_KEY = "je-settings";

export function resolveSettings(stored: string | null): Settings {
	const allowed = {
		theme: ["system", "light", "dark"],
		motion: ["system", "reduce", "full"],
		transparency: ["system", "reduce", "full"],
	};
	const result: Record<string, string> = {
		theme: "system",
		motion: "system",
		transparency: "system",
	};
	let parsed: unknown = null;
	try {
		parsed = stored ? JSON.parse(stored) : null;
	} catch {
		parsed = null;
	}
	if (parsed && typeof parsed === "object") {
		for (const key of Object.keys(allowed) as (keyof typeof allowed)[]) {
			const value = (parsed as Record<string, unknown>)[key];
			if (typeof value === "string" && allowed[key].includes(value))
				result[key] = value;
		}
	}
	return result as Settings;
}

export function applySettings(
	root: { dataset: Record<string, string | undefined> },
	settings: Settings,
): void {
	for (const [key, value] of Object.entries(settings)) {
		if (value === "system") delete root.dataset[key];
		else root.dataset[key] = value;
	}
}
