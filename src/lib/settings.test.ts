import { describe, expect, test } from "vitest";
import { applySettings, resolveSettings, SETTINGS_KEY } from "./settings";

const system = { theme: "system", motion: "system", transparency: "system" };

describe("resolveSettings", () => {
	test("nothing stored resolves every setting to system", () => {
		expect(resolveSettings(null)).toEqual(system);
	});

	test("a stored override is kept and the rest stay system", () => {
		expect(resolveSettings('{"theme":"dark"}')).toEqual({
			...system,
			theme: "dark",
		});
	});

	test("all valid overrides are kept", () => {
		const stored =
			'{"theme":"light","motion":"reduce","transparency":"full"}';
		expect(resolveSettings(stored)).toEqual({
			theme: "light",
			motion: "reduce",
			transparency: "full",
		});
	});

	test("invalid values fall back to system", () => {
		expect(
			resolveSettings(
				'{"theme":"purple","motion":5,"transparency":null}',
			),
		).toEqual(system);
	});

	test("malformed JSON falls back to system", () => {
		expect(resolveSettings("{not json")).toEqual(system);
		expect(resolveSettings('"dark"')).toEqual(system);
	});
});

describe("applySettings", () => {
	test("overrides become data attributes and system removes them", () => {
		const root = { dataset: { theme: "light" } as Record<string, string> };
		applySettings(root, {
			theme: "system",
			motion: "reduce",
			transparency: "system",
		});
		expect(root.dataset).toEqual({ motion: "reduce" });
	});
});

test("settings are stored under a stable key", () => {
	expect(SETTINGS_KEY).toBe("je-settings");
});
